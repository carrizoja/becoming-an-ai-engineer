# Design

## Context

Modules 2-6 left a measured baseline in the labs repository:
- **Module 2's `rag` package:** 79 chunks in `corpus.json`, 19 labelled questions (18 answerable, 1 unanswerable), `retrieve` on Chroma with `nomic-embed-text`, and recall@k, hit@k, and LLM-judged faithfulness. Module 2's judge defaults to `llama3.2` (`JUDGE_MODEL`); the spike showed it is unreliable on these answers (see the spike checklist), so Module 7 judges with `llama3.1:8b`.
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
`Qwen/Qwen2.5-1.5B-Instruct` (Apache-2.0, ungated; `qwen2.5:1.5b` in Ollama), chosen at the spike, where it showed the clearest gap. It meets the four conditions:
- it is ungated on Hugging Face, so no account is needed;
- its licence allows the exercise to redistribute an adapter;
- llama.cpp can convert it to GGUF;
- it fits LoRA training in float32 on 11 GB.

Candidates are small instruct models from the Qwen and Gemma families. Llama 3.2 is excluded because Hugging Face gates it behind licence acceptance.

### The training set: distillation from `llama3.1:8b`
For each of the 79 chunks, `llama3.1:8b` writes questions and grounded, cited answers. Each answer uses the same retrieval and prompt the evaluation uses, so the training input matches inference. Unanswerable examples pair a question with chunks that do not contain its answer, and the target is the refusal. The pairs are formatted with the base model's chat template, deduplicated, and split 90/10 into training and validation by chunk, so no chunk appears in both.

Contamination is prevented in two layers, then reviewed by a person:
1. The 21 chunks that are expected sources of evaluation questions are never used to generate pairs, so the training set is built from the other 58 chunks. Retrieved context may still include them, as it does at inference.
2. Every training question is embedded with `nomic-embed-text` and dropped if its cosine similarity to any of the 19 evaluation questions is 0.75 or more.
3. The exercise prints the closest training questions between 0.65 and 0.75 for review. The spike found a generated question that asks the same thing as evaluation question 1 at only 0.685, from a chunk that is not an evaluation source, so no automatic rule is enough on its own. Lesson 2 says so.

The generated set is committed to the labs repository with its generation settings, so lessons 3-5 run without regenerating it.

*Alternative considered:* writing the training pairs by hand. Rejected, because a few hundred pairs are needed and distillation is the common practice the lesson should teach, including its risk of copying the teacher's mistakes.

### LoRA with PEFT and TRL
Lesson 3 trains with `peft` LoRA through `trl`'s `SFTTrainer`, with the loss computed on the answer tokens only. It reports:
- the trainable-parameter count against the total;
- peak GPU memory and time per epoch;
- training and validation loss per step.

It trains past the best validation loss to show overfitting, then keeps the best checkpoint. Settings from the spike:
- float32, batch size 1 with 2-step gradient accumulation, and gradient checkpointing (without checkpointing, batch 2 runs out of memory on 11 GB);
- LoRA r 16, alpha 32, on every attention and MLP projection;
- `use_kernels=False` when loading, because transformers 5 swaps in Hub kernels that reject sm_61.

Lesson 3 also runs the same steps in float16 and in 4-bit (QLoRA), because both results teach something. Float16 is 2.3× slower on Pascal and saves no memory. QLoRA cuts peak memory from 6.88 GB to 2.24 GB at 33% more time, so a 4 GB GPU can train.

Every training exercise unloads Ollama's models first, because a loaded model takes the GPU memory training needs.

### Evaluation through the Module 6 gate
Lesson 4 runs Module 2's pipeline on the 19 questions with three answering models: the base model, the base model with the adapter, and `llama3.1:8b`. Retrieval is unchanged, and `llama3.1:8b` judges. It reports:
- recall@5 and hit@5, as a check that retrieval did not change;
- faithfulness, wrong refusals, and the correct refusal;
- the judge-free format checks: a refusal mixed into an answer, an answer that starts with a citation, and an answer longer than three sentences;
- time per question.

The lesson also shows the `llama3.2` judge's misreadings from the spike, as the reason for the stronger judge, and notes that the judge is also the teacher, which may favour answers that sound like it.

The adapter's results become a new baseline, and Module 6's `check` compares the base model's run with it, so the gate shows the improvement as a pass and a degraded adapter as a failure.

Ten general prompts that are unrelated to the course are answered by both the base model and the fine-tuned one and judged side by side, to show what the adapter cost outside its task.

### Serving through Ollama
Lesson 5 merges the adapter into the base weights, converts the result to GGUF with llama.cpp's converter, and quantizes it twice, to `Q4_K_M` and `Q8_0`. The exercise then:
1. creates an Ollama model from a Modelfile that sets the chat template;
2. reruns lesson 4's evaluation through Ollama, to measure what each quantization level cost in quality;
3. reports load time, memory, and time per question against `llama3.1:8b`.

The lesson also shows the alternative to merging: the adapter converted to GGUF (37 MB in float16) and loaded with `ADAPTER` on top of `qwen2.5:1.5b`. The safetensors adapter does not load in Ollama for this model. The trade-off: the adapter is small and shares the base model, but it was trained on full-precision weights and is applied to a 4-bit base, so the lesson measures both ways.

Measured at task 3.6: `Q4_K_M` (0.99 GB) lost faithfulness (7/17 against 9/15 for the float32 adapter), and 2 of 19 answers looped on a repeated sentence until the output cap. The gate fails it. `Q8_0` (1.65 GB, 2.07 GB loaded) kept the quality: 13/16 faithful, every answer in format, no loops, and the gate passes. Both Modelfiles cap answers at 200 tokens (`num_predict`), the same cap lesson 4 used, because an uncapped looping answer runs until the context is full. Q8_0 is the model the lesson recommends serving; Q4_K_M shows the cost of going further.

*Alternative considered:* serving with `transformers` or vLLM. Rejected. The course already serves every model through Ollama, and vLLM needs a newer GPU than the reference machine.

### Pinned versions
Chosen at the spike, in a `fine-tuning` dependency group that CI does not install:
- `torch==2.14.1` from the CUDA 12.6 index. CUDA 12.8 builds have no sm_6x kernels and fail on the GTX 1080 Ti with "no kernel image is available".
- `transformers==5.27.0`, `peft==0.22.0`, `trl==1.19.0`, `datasets==5.2.0`, `bitsandbytes==0.50.2`, and `sentencepiece==0.2.3`, which the converter needs.
- llama.cpp `b13075`: its CPU build's `llama-quantize`, and `convert_hf_to_gguf.py` and `convert_lora_to_gguf.py` with the `gguf-py` from the same tag.

The labs README lists them all.

## Risks / Trade-offs

- [PyTorch drops Pascal from its remaining CUDA builds] → the spike confirmed the CUDA 12.8 builds already did. `torch==2.14.1+cu126` is pinned, and the README names the GPU it was tested on and the 4-bit option for smaller cards.
- [The training set copies the teacher's mistakes] → lesson 2 checks a sample of pairs against their chunks with the faithfulness judge and reports the rate, and lesson 4 compares the student with the teacher on the same metrics.
- [The evaluation leaks into training] → the contamination check runs before every training run, and a deterministic test proves it drops a planted duplicate.
- [The adapter barely helps on 18 answerable questions] → the lessons report what the numbers show. With 19 questions, a change of one answer is about 5 points, so lesson 4 states that resolution and does not claim more.
- [Learners without an NVIDIA GPU cannot train] → the README states the requirement and the spike's CPU-only time. The trained adapter is committed so lessons 4-5 run without training.
- [Training or conversion is slow or uses too much disk] → exercises print expected time and disk use, keep the downloads in one cache folder, and remove merged intermediate files at the end.
- [Quantization changes the answers] → lesson 5 reruns the evaluation after quantization and reports the difference.

## Migration Plan

None for the site. The labs repository gains a new module and pins. Module 2's and Module 6's code is imported unchanged, so their exercises keep working.

## Spike checklist (task 1.1)

Run on 2026-12-08 with `module-07-fine-tuning/spike.py` and `spike_lora.py` in the labs repository (GTX 1080 Ti 11 GB, 20 CPU cores, Python 3.14; results in `module-07-fine-tuning/spike-results.json`).

- **PyTorch on Pascal: works.** `torch 2.14.1+cu126` lists `sm_60` among its architectures and runs a matrix multiply on the GPU. The CUDA 12.8 build (`2.11.0+cu128`, architectures from `sm_75`) fails with "no kernel image is available for execution on the device". The `fine-tuning` group resolves with the existing pins, and `uv sync --locked` (what CI runs) leaves the group out. Module 6's tests still pass: 48 passed.
- **Gap: yes, but the judge matters.** With Module 2's `llama3.2` judge, `llama3.1:8b` scored 3/17 faithful, no better than the small models. Its "unsupported claims" were sentences from the sources, not from the answers. With `llama3.1:8b` judging the same recorded answers:

  | Model | Faithful | Refusals | Format |
  |---|---|---|---|
  | `llama3.1:8b` | 16/17 | 1/1 correct | 19/19 within three sentences, 0 start with a citation |
  | `qwen2.5:1.5b` | 12/15 | 3 answerable questions refused, 4 answers with `NOT_IN_SOURCES` mixed in | 18/19 start with a citation, 5/19 within three sentences |
  | `qwen2.5:0.5b` | 14/17 | missed the unanswerable question | 19/19 start with a citation, 6/19 within three sentences |

  Answer time: `qwen2.5:1.5b` 1.07 s, `llama3.1:8b` 2.55 s per answer. The 0.5B run's 10.2 s includes model swaps with the judge.
- **Base model: `Qwen/Qwen2.5-1.5B-Instruct`.** Apache-2.0, ungated, and downloaded without a login: 2.9 GB in 47 s. It has the clearest behaviour gap.
- **Training set.** The teacher wrote 3 questions per chunk, and each was answered through retrieval: 3.76 s per pair, so about 15 minutes for 79 chunks (less for the 58 used). All 9 pairs were cited, and every source chunk was retrieved. Paraphrases of the evaluation questions scored 0.709-0.966 against their originals (median 0.842). The closest pair of different evaluation questions scored 0.729. A 0.75 threshold catches 15 of 19 paraphrases, which led to the two-layer rule above.
- **LoRA (10 steps, 9 pairs, r 16):** 18,464,768 trainable parameters out of 1,562,179,072 (1.18%).

  | Precision | Peak memory | Time per step | Loss |
  |---|---|---|---|
  | float32 | 6.88 GB | 2.23 s | 0.95 to 0.29 |
  | float16 | 6.93 GB | 5.10 s | same curve |
  | NF4 (QLoRA) | 2.24 GB | 2.97 s | 0.85 to 0.29 |
  | CPU | — | 65.5 s | — |

  Float32 with batch 2 and no checkpointing ran out of memory. A loaded Ollama model also causes an out-of-memory error. Transformers 5.27 fails on load unless `use_kernels=False`.
- **Serving: works.**
  - Merging the adapter and converting to GGUF takes 20 s and gives float16 at 3.09 GB; quantizing to Q4_K_M takes 22 s and gives 0.99 GB.
  - `ollama create` from a Modelfile with Qwen's template and default system line (the same text the training chat template adds) takes 5 s.
  - After only 10 steps, answers no longer start with a citation or mix in a refusal.
  - The GGUF adapter (37 MB) loads with `ADAPTER` on `qwen2.5:1.5b`. The safetensors adapter (71 MB) does not ("open adapter_config.json: no such file or directory").
