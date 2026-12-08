# Design

## Context

Modules 2-6 left a measured baseline in the labs repository:
- **Module 2's `rag` package:** 79 chunks in `corpus.json`, 19 labelled questions (18 answerable, 1 unanswerable), `retrieve` on Chroma with `nomic-embed-text`, and recall@k, hit@k, and LLM-judged faithfulness, with `llama3.1:8b` as the judge.
- **Module 5's measured run with `llama3.1:8b`:** recall@5 0.67, hit@5 12/18, faithfulness 5/7, refusal 0/1, 2.60 s per question on a GTX 1080 Ti.
- **Module 6's regression gate:** a committed `baseline.json` with tolerances, a `check` command that compares a run with it, and deterministic tests run by the labs repository's GitHub Actions workflow.
- **Hardware:** the course reference machine has a GTX 1080 Ti (Pascal, compute capability 6.1, 11 GB) and 60 GB of RAM. Pascal has no bfloat16 and slow float16, and recent PyTorch CUDA builds may no longer ship kernels for it.

## Goals / Non-Goals

**Goals:**
- Fine-tuning is measured on the same baseline as every earlier module. The corpus, the 19 questions, the retriever, the prompts, and the judge stay fixed, and only the answering model changes.
- The evaluation set never reaches the training set, and a check proves it.
- Training runs on the learner's own GPU with no account. The base model is downloaded without a login, and the result is served by the same local Ollama.
- Each lesson shows a decision with its cost as well as its benefit: what the adapter improved, what it made worse, and what it costs to serve.

**Non-Goals:**
- Getting a small model to beat `llama3.1:8b` in general. The goal is to close the gap on this one task and to measure it.
- Hyperparameter search beyond what lesson 3 needs to show overfitting.
- Full fine-tuning, RLHF, DPO, and multi-GPU training.

## Decisions

### The task: grounded, cited answers from a small model
The adapter teaches a small instruct model (0.5-1.5 B parameters) to do what Module 2's pipeline asks of `llama3.1:8b`:
- answer from the retrieved chunks;
- cite them in the course's format;
- say it cannot answer when the chunks do not contain the answer.

This is a behaviour and format task, the kind fine-tuning suits. Prompting a small model is the baseline, and RAG already supplies the knowledge. A smaller model also makes the Module 6 latency and memory figures better if it holds the quality, which gives the module a measurable reason to exist.

*Alternative considered:* fine-tuning to memorise the course content. Rejected. RAG already supplies the knowledge, and teaching knowledge through weights is the mistake lesson 1 warns against.

### The base model
The base model is chosen at the spike and must meet four conditions:
- it is ungated on Hugging Face, so no account is needed;
- its licence allows the exercise to redistribute an adapter;
- llama.cpp can convert it to GGUF;
- it fits LoRA training in float32 on 11 GB.

Candidates are small instruct models from the Qwen and Gemma families. Llama 3.2 is excluded because Hugging Face gates it behind licence acceptance.

### The training set: distillation from `llama3.1:8b`
For each of the 79 chunks, `llama3.1:8b` writes questions and grounded, cited answers. Each answer uses the same retrieval and prompt the evaluation uses, so the training input matches inference. Unanswerable examples pair a question with chunks that do not contain its answer, and the target is the refusal. The pairs are formatted with the base model's chat template, deduplicated, and split 90/10 into training and validation by chunk, so no chunk appears in both.

The contamination check embeds every training question with `nomic-embed-text`. It drops any question whose cosine similarity to one of the 19 evaluation questions is at or above a threshold, which the spike picks, and the exercise prints how many were dropped.

The generated set is committed to the labs repository with its generation settings, so lessons 3-5 run without regenerating it.

*Alternative considered:* writing the training pairs by hand. Rejected, because a few hundred pairs are needed and distillation is the common practice the lesson should teach, including its risk of copying the teacher's mistakes.

### LoRA with PEFT and TRL
Lesson 3 trains with `peft` LoRA through `trl`'s `SFTTrainer`, with the loss computed on the answer tokens only. It reports:
- the trainable-parameter count against the total;
- peak GPU memory and time per epoch;
- training and validation loss per step.

It trains past the best validation loss to show overfitting, then keeps the best checkpoint. Precision is float32 unless the spike shows float16 is stable on Pascal; bfloat16 is not available on this card. QLoRA (4-bit) is used only if the spike shows `bitsandbytes` works on compute capability 6.1, and it is otherwise explained but not run.

### Evaluation through the Module 6 gate
Lesson 4 runs Module 2's pipeline on the 19 questions with three answering models: the base model, the base model with the adapter, and `llama3.1:8b`. Retrieval and the judge are unchanged. It reports recall@5 and hit@5 as a check that retrieval did not change, plus faithfulness, citation rate, refusal, and time per question.

The adapter's results become a new baseline, and Module 6's `check` compares the base model's run with it, so the gate shows the improvement as a pass and a degraded adapter as a failure.

Ten general prompts that are unrelated to the course are answered by both the base model and the fine-tuned one and judged side by side, to show what the adapter cost outside its task.

### Serving through Ollama
Lesson 5 merges the adapter into the base weights, converts the result to GGUF with llama.cpp's converter, and quantizes it (for example `Q4_K_M`). The exercise then:
1. creates an Ollama model from a Modelfile that sets the chat template;
2. reruns lesson 4's evaluation through Ollama, to show that quantization kept the quality;
3. reports load time, memory, and time per question against `llama3.1:8b`.

Ollama's `ADAPTER` directive is checked at the spike as the alternative to merging, and the lesson explains the trade-off.

*Alternative considered:* serving with `transformers` or vLLM. Rejected. The course already serves every model through Ollama, and vLLM needs a newer GPU than the reference machine.

### Pinned versions
Chosen at the spike, together with the existing pins: `torch` (a CUDA build with sm_61 kernels), `transformers`, `peft`, `trl`, `datasets`, and the llama.cpp release used for conversion and quantization. The labs README lists them all.

## Risks / Trade-offs

- [The current PyTorch CUDA wheels do not support Pascal (sm_61)] → the spike checks this first. If they don't, it pins the newest PyTorch build that does, and the lesson states the GPU generations it was tested on.
- [The training set copies the teacher's mistakes] → lesson 2 checks a sample of pairs against their chunks with the faithfulness judge and reports the rate, and lesson 4 compares the student with the teacher on the same metrics.
- [The evaluation leaks into training] → the contamination check runs before every training run, and a deterministic test proves it drops a planted duplicate.
- [The adapter barely helps on 18 answerable questions] → the lessons report what the numbers show. With 19 questions, a change of one answer is about 5 points, so lesson 4 states that resolution and does not claim more.
- [Learners without an NVIDIA GPU cannot train] → the README states the requirement and the spike's CPU-only time. The trained adapter is committed so lessons 4-5 run without training.
- [Training or conversion is slow or uses too much disk] → exercises print expected time and disk use, keep the downloads in one cache folder, and remove merged intermediate files at the end.
- [Quantization changes the answers] → lesson 5 reruns the evaluation after quantization and reports the difference.

## Migration Plan

None for the site. The labs repository gains a new module and pins. Module 2's and Module 6's code is imported unchanged, so their exercises keep working.

## Spike checklist (task 1.1)

To be filled in by task 1.1.
