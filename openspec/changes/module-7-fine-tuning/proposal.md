# Proposal

## Why

The skills analysis that started the course listed six gaps: LLM frameworks, RAG, fine-tuning, MLOps, vector databases, and prompt engineering. Modules 1-6 cover every gap except fine-tuning, which Modules 2 and 6 left out of scope. AI engineering jobs expect an engineer to know when fine-tuning is the right tool, to build a training set without leaking the evaluation into it, to train an adapter on modest hardware, to prove with numbers that it helped, and to serve the result. Module 7 does this on the course's own baseline: a small model is fine-tuned to answer the 19 labelled questions the way `llama3.1:8b` does, grounded and cited, and is measured with the Module 2 metrics and the Module 6 regression gate.

## What Changes

- Publish **Module 7: Fine-tuning**, five lessons in English and Spanish:
  1. When to fine-tune: prompting, RAG, and fine-tuning compared by what each changes (instructions, knowledge, behaviour). A small open-weight model is measured on the 19 questions with Module 2's RAG pipeline, against `llama3.1:8b`, to show the gap fine-tuning has to close.
  2. Building a training set: synthetic question-and-answer pairs generated from the 79 corpus chunks with `llama3.1:8b` as the teacher, including unanswerable questions. The pairs are formatted with the model's chat template, deduplicated, and split into training and validation sets. A contamination check removes any pair too close to one of the 19 evaluation questions.
  3. LoRA fine-tuning: a LoRA adapter trained on the local GPU, covering rank, alpha, target modules, trainable-parameter count, memory use, training time, and the training and validation loss curves. Overfitting is shown and stopped.
  4. Evaluating the fine-tuned model: the base model, the fine-tuned model, and `llama3.1:8b` are compared on the 19 questions with recall, faithfulness, citation, and refusal, run through the Module 6 regression gate. A small set of general prompts checks what the model got worse at.
  5. Serving the adapter: the adapter is merged, converted to GGUF, quantized, and loaded into Ollama with a Modelfile. Module 2's RAG pipeline is then run on it, and its latency and memory are measured against `llama3.1:8b`.
- In the labs repository (`carrizoja/becoming-an-ai-engineer-labs`):
  - Add `module-07-fine-tuning` with five Python exercises. Like Modules 3-6, they import Module 2's `rag` package and Module 6's gate through a bootstrap module.
  - Add fine-tuning rows to the README coverage matrix and a Module 7 setup section with the GPU requirements.
- The course home lists Module 7 after Modules 0-6.

Out of scope:
- Full fine-tuning (every weight), pre-training, and RLHF or DPO.
- Hosted fine-tuning APIs and GPU clouds that need an account (OpenAI fine-tuning, Colab, hosted notebooks).
- Models gated behind an account or licence acceptance.
- Publishing the adapter to a model hub.
- Running training inside GitHub Actions.
- A new site playground.

## Capabilities

### New Capabilities

None. Module 7 is course content and labs, and uses site features that already exist.

### Modified Capabilities
- `course-catalog`: "Published curriculum" adds Module 7 (Fine-tuning).

## Impact

- **Site:**
  - New MDX content: 5 lessons in each of the 2 languages, plus the module pages.
  - The published-curriculum, course-home, and last-lesson navigation e2e checks are updated for eight modules.
  - No new components.
- **Labs repository:**
  - New pinned Python dependencies, chosen at the spike: PyTorch (a CUDA build that supports the course GPU), `transformers`, `peft`, `trl`, `datasets`, and the llama.cpp conversion tooling for GGUF.
  - Module 2's `rag` package and Module 6's gate are imported, never copied.
  - The existing CI workflow runs the new deterministic tests (data formatting, contamination check, gate comparison); training is never run in CI.
- **Learners:**
  - Training needs an NVIDIA GPU. The course reference is a GTX 1080 Ti with 11 GB.
  - The README states the minimum memory, and the CPU-only run time the spike measures.
  - The base model downloads from Hugging Face with no account.
  - Everything else runs with Ollama alone (`llama3.1:8b`, `nomic-embed-text`), and nothing listens beyond `localhost`.
