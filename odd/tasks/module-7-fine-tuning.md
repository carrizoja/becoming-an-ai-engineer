# Module 7: Fine-tuning

Objective: apply the OpenSpec change `module-7-fine-tuning` across the course and labs repositories. Branch: `feat/module-7-fine-tuning` in both. Delivery: `ask-on-risk`; test runners: the commands specified by each OpenSpec task.
Forecast: over 400 authored changed lines across 17 tasks; local work-unit commits only, with publishing left to the user.

## Specs

S1. Module 7 covers fine-tuning: "Fine-tuning (Recommended)" was chosen for "Which topic should Module 7 cover?"

S2. Propose the module: "Yes, propose Module 7"

S3. Implement task by task as the user directs.

S4. Treat `openspec/changes/module-7-fine-tuning/` (proposal, design, tasks) as the implementation source of truth.

## Tasks

- T1 (OpenSpec 1.1; S3-S4) — inline — done: labs 00cab3c (see L3)
- T2 (OpenSpec 2.1; S3-S4) — inline — done (see L4)
- T3 (OpenSpec 3.1; S3-S4) — inline — pending
- T4 (OpenSpec 3.2; S3-S4) — inline — pending
- T5 (OpenSpec 3.3; S3-S4) — inline — pending
- T6 (OpenSpec 3.4; S3-S4) — inline — pending
- T7 (OpenSpec 3.5; S3-S4) — inline — pending
- T8 (OpenSpec 3.6; S3-S4) — inline — pending
- T9 (OpenSpec 3.7; S3-S4) — inline — pending
- T10 (OpenSpec 4.1; S3-S4) — inline — pending
- T11 (OpenSpec 4.2; S3-S4) — inline — pending
- T12 (OpenSpec 4.3; S3-S4) — inline — pending
- T13 (OpenSpec 4.4; S3-S4) — inline — pending
- T14 (OpenSpec 5.1; S3-S4) — inline — pending
- T15 (OpenSpec 5.2; S3-S4) — inline — pending
- T16 (OpenSpec 6.1; S3-S4) — inline — pending
- T17 (OpenSpec 6.2; S3-S4) — inline — pending

## Log

L1 (2026-12-08): "Yes, propose Module 7" — topic chosen: "Fine-tuning (Recommended)". Proposal committed 9241d09.

L2 (2026-12-08): "Go with 1.1 new feature: add to openspec a dashboard with reports and progress visualization. Ask me about that if you have any questions" — clarified: "I would like a dashboard for the entire website showing to the student their own progress in the course"; "Page on the course site"; "Mark as complete (Recommended)". The dashboard is a separate change, `learner-progress-dashboard`, proposed on branch `feat/learner-progress-dashboard` (d2eb0d8), not part of this feature. Spike 1.1 started.

L3 (2026-12-08): "ok, continue when it finishes" — spike 1.1 done; labs commit 00cab3c (spike.py, spike_lora.py, spike-results.json, `fine-tuning` dependency group). Findings in design.md "Spike checklist": torch 2.14.1+cu126 runs on sm_61 (cu128 fails); Module 2's llama3.2 judge misreads sources as claims, so Module 7 judges with llama3.1:8b (8B 16/17 faithful vs qwen2.5:1.5b 12/15 with 3 wrong refusals, 4 mixed refusals, 18/19 leading citations); base model Qwen2.5-1.5B-Instruct; contamination: exclude the 21 evaluation-source chunks, threshold 0.75, print 0.65-0.75 for review; LoRA fp32 6.88 GB 2.23 s/step, fp16 slower, NF4 2.24 GB, CPU 65 s/step; merge -> GGUF -> Q4_K_M 0.99 GB -> Ollama works, and a GGUF adapter loads with ADAPTER. Module 6 tests: 48 passed. Scratch models and files removed.

Next: task 2.1 (e2e checks for eight modules).

L4 (2026-12-08): "Go ahead with task 2.1" — T2:
- Rebased `feat/module-7-fine-tuning` (local, unpushed) onto main at ca824ec, which brings in the learner progress dashboard.
- `tests/e2e/course-home.spec.ts` now expects 8 modules, with Module 7 "Module 7: Fine-tuning" linking to `/modules/fine-tuning`; it is marked `test.fail()` until task 4.1.
- `tests/e2e/published-curriculum.spec.ts` lists "Module 7: Fine-tuning" and "Módulo 7: Ajuste fino"; both language checks are marked `test.fail()` until task 5.2.
- Same pattern as Modules 3-6.
- Checks:
  - With the markers removed temporarily, all 3 checks fail with "Expected: 8, Received: 7", so they fail for the right reason.
  - With the markers in place, `npm run test:e2e` gives 60 passed, the 3 counted as expected failures.
- Risk: none (tests only).

Next: T3 (OpenSpec 3.1, labs `module-07-fine-tuning` bootstrap and shared model loading).
