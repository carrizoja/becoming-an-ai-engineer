# Tasks

## 1. Spike

- [x] 1.1 Spike in the labs repository on the course GPU. Fill in the "Spike checklist" section of `design.md`:
  - Find a PyTorch CUDA build that runs on the GTX 1080 Ti (sm_61), and pin it with `transformers`, `peft`, `trl`, and `datasets` alongside the existing pins; confirm `uv sync` resolves them and a tensor operation runs on the GPU.
  - Choose the base model (ungated, a licence that allows the adapter to be redistributed, convertible to GGUF, LoRA in float32 within 11 GB); record its size, licence, and chat template.
  - Measure the base model and `llama3.1:8b` on the 19 questions with Module 2's pipeline (faithfulness, citation, refusal, time per question) to confirm there is a gap worth closing.
  - Generate a small training set (one chunk's worth) with `llama3.1:8b` and record the time per pair, to estimate the full set.
  - Train a LoRA adapter for a few steps; record the trainable parameters, peak memory, time per step, and whether float16 is stable; check whether `bitsandbytes` 4-bit works on sm_61.
  - Merge, convert to GGUF, quantize, and load the result into Ollama; confirm it answers one question, and check whether Ollama's `ADAPTER` directive works for this base model.
  - Time one training step on the CPU, for the README.
  - Pick the contamination threshold from the similarity of paraphrases of the 19 questions.

## 2. Site: published curriculum

- [x] 2.1 Update the published-curriculum and course-home e2e checks for eight modules (Module 7: "Fine-tuning" / "Ajuste fino"). Mark the curriculum check as expected to fail until task 5.2, and the course-home check until task 4.1; verify `npm run test:e2e` shows them as expected failures.

## 3. Labs: Module 7 exercises (labs repository)

- [x] 3.1 Add `module-07-fine-tuning` with its bootstrap module (importing Module 2's `rag` and Module 6's gate) and shared model-loading code, with tests; verify the tests pass and Module 6's tests still pass.
- [x] 3.2 Add exercise `01-when-to-fine-tune`: the base model and `llama3.1:8b` on the 19 questions with Module 2's pipeline; verify it exits 0 and saves `results.json` with faithfulness, citation, refusal, and time per question for both.
- [x] 3.3 Add exercise `02-training-set`: generate the pairs from the 79 chunks with `llama3.1:8b`, add unanswerable pairs, apply the chat template, deduplicate, split by chunk, and run the contamination check; commit the set with its generation settings; add a deterministic test that a planted copy of an evaluation question is dropped; verify the exercise exits 0 and prints the counts at each step.
- [x] 3.4 Add exercise `03-lora`: train the adapter, save the loss curves, show overfitting, and keep the best checkpoint; commit the adapter; verify it exits 0, reports trainable parameters, peak memory, and time, and that the kept checkpoint has the lowest validation loss.
- [x] 3.5 Add exercise `04-evaluating`: the base model, the adapter, and `llama3.1:8b` on the 19 questions, the new gate baseline, Module 6's `check` against it, and the ten general prompts; verify it exits 0, retrieval metrics are identical across the three models, and the gate passes on the adapter's run and fails on the base model's run.
- [x] 3.6 Add exercise `05-serving`: merge, convert to GGUF, quantize, create the Ollama model, rerun the evaluation through Ollama, and measure latency and memory against `llama3.1:8b`; verify it exits 0, the Ollama model answers, and intermediate files are removed at the end.
- [x] 3.7 Update the labs README: the Module 7 setup, the GPU requirements and the CPU-only time, pinned versions, the disk space needed, and the fine-tuning coverage-matrix rows; verify every link resolves to an existing folder, and that the CI workflow runs the new deterministic tests and passes on a labs pull request.

## 4. Module 7 lessons (English)

- [x] 4.1 Write the Module 7 module page (slug `fine-tuning`, at `/modules/fine-tuning`) and lessons 1-2 (When to fine-tune; Building a training set), with exercises declared (`languages: ["python"]`); remove the expected-failure marker from the course-home check; verify `npm run build`, the content-collection tests, and the course-home check pass, and every number matches the exercise output.
- [x] 4.2 Write lessons 3-4 (LoRA fine-tuning; Evaluating the fine-tuned model); verify the build passes and every number matches the exercise output.
- [x] 4.3 Write lesson 5 (Serving the adapter); verify the build passes, every number matches the exercise output, and every Module 7 exercise link resolves in the labs repository.
- [x] 4.4 Update the last-lesson navigation e2e check to Module 7's last lesson, and the cross-module check from Module 6's last lesson to Module 7's first; verify `npm run test:e2e`.

## 5. Translation

- [x] 5.1 Translate the Module 7 page and the five lessons to Spanish with `sourceHash` recorded, using the terms from the Module 2-6 translations and keeping code blocks identical; remove the expected-failure marker from the Spanish-availability check; verify the translation workflow test and that check pass.
- [x] 5.2 Remove the expected-failure marker from the published-curriculum check; verify it passes.

## 6. Integration

- [x] 6.1 Run the build, Vitest, and Playwright suites, and crawl the GitHub Pages base-path build for broken internal links; verify all pass and 0 links are broken.
- [ ] 6.2 After merge and deploy, open Module 7 on the live site in English and Spanish; confirm every lesson loads with no translation notice and every exercise link resolves.

## Workflow follow-up

- Merge the labs branch (and confirm it is not a draft) before ticking 4.3, because the lessons link to its folders on `main`.
- Task 5.1 makes the `/es/` curriculum check pass, so do 5.1 and 5.2 together.
- Free port 4321 before running `npm run test:e2e`, or Playwright reuses whatever server holds it.
- Archive the change with `/opsx:archive` after 6.2.
