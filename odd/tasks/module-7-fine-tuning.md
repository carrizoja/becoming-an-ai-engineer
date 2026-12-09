# Module 7: Fine-tuning

Objective: apply the OpenSpec change `module-7-fine-tuning` across the course and labs repositories. Delivery: `ask-on-risk`, resolved to `feature-branch-chain`; tracker PR #21 and child PRs #22-#27. Test runners: the commands specified by each OpenSpec task.
Forecast: over 400 authored changed lines across 17 tasks. Published as six dependent review slices, each within the 400-line review budget; merge and live verification remain user-controlled.

## Specs

S1. Module 7 covers fine-tuning: "Fine-tuning (Recommended)" was chosen for "Which topic should Module 7 cover?"

S2. Propose the module: "Yes, propose Module 7"

S3. Implement task by task as the user directs.

S4. Treat `openspec/changes/module-7-fine-tuning/` (proposal, design, tasks) as the implementation source of truth.

## Tasks

- T1 (OpenSpec 1.1; S3-S4) — inline — done: labs 00cab3c (see L3)
- T2 (OpenSpec 2.1; S3-S4) — inline — done (see L4)
- T3 (OpenSpec 3.1; S3-S4) — inline — done: labs 867ce16 (see L5)
- T4 (OpenSpec 3.2; S3-S4) — inline — done: labs 6b99633 (see L6)
- T5 (OpenSpec 3.3; S3-S4) — delegated (Copilot CLI, user request) — done: labs 9c32bef (see L7)
- T6 (OpenSpec 3.4; S3-S4) — inline — done: labs 276817c (see L8)
- T7 (OpenSpec 3.5; S3-S4) — inline — done: labs 5b1d068 (see L9)
- T8 (OpenSpec 3.6; S3-S4) — inline — done: labs b566883, 5db4e43 (see L10-L11)
- T9 (OpenSpec 3.7; S3-S4) — inline — done: labs ea75ef7; CI passed on labs PR #8 (see L12-L13)
- T10 (OpenSpec 4.1; S3-S4) — inline — done: course 00deb09 (see L15)
- T11 (OpenSpec 4.2; S3-S4) — inline — done: course c153fad (see L16)
- T12 (OpenSpec 4.3; S3-S4) — inline — done: course c9871ba (see L17)
- T13 (OpenSpec 4.4; S3-S4) — inline — done: course 522e779 (see L18)
- T14 (OpenSpec 5.1; S3-S4) — inline — done: course 9908870, 2f213e9 (see L19)
- T15 (OpenSpec 5.2; S3-S4) — inline — done: course ef6b9ea (see L20)
- T16 (OpenSpec 6.1; S3-S4) — inline — done (see L21)
- T17 (OpenSpec 6.2; S3-S4) — inline — done: verified on the live site after PRs #28-#29 (see L23)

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

L5 (2026-12-08): "Go ahead with task 3.1" — T3, labs 867ce16:
- `module-07-fine-tuning/bootstrap.py`:
  - puts Module 2 on the path; `load_module2_evaluation()`;
  - `load_gate()` loads Module 6's `regression_gate`. It gives the gate's own `import bootstrap` Module 6's bootstrap, then restores Module 7's and the path.
- `module-07-fine-tuning/models.py`:
  - the spike's choices: `BASE_MODEL`, `OLLAMA_BASE_MODEL`, `TEACHER`/`JUDGE` llama3.1:8b, `LORA_SETTINGS` r16/alpha32 on all 7 projections;
  - `check_settings`: fp32 or nf4, cuda or cpu, no nf4 on cpu. fp16 is left out because it was slower with no memory saving;
  - `gpu_problem`: explains no GPU, or a build without the GPU's architecture (the cu128-on-sm_61 case), and points to cu126;
  - `loaded_ollama_models`/`unload_ollama_models`, because a loaded Ollama model makes training run out of memory;
  - `prompt_text`: Module 2's `build_messages` in the base model's chat template, used by both training and evaluation;
  - `load_settings`/`load_model`, with an optional adapter and `use_kernels=False`; `generate_answer` with greedy decoding; `peak_memory_gb`.
  - torch, transformers, and peft are imported lazily, because CI does not install the fine-tuning group.
- Checks:
  - RED: both test files failed with "No module named 'bootstrap'" / "'models'". GREEN: 18 passed, 1 skipped (GPU test).
  - `RUN_GPU_TESTS=1`: the GPU test passed (fp32 load, two identical greedy answers, peak memory over 1 GB).
  - CI-like `uv run --isolated --locked` (torch absent): 17 passed, 2 skipped.
  - Module 6: 48 passed.
  - ruff is not installed in the labs environment, so no lint was run.
- Risk: none. New files only; Module 6's gate is loaded, not changed.
- CI does not run Module 7's tests yet; that is task 3.7.

L6 (2026-12-08): "Go ahead with task 3.2" — T4:
- `module-07-fine-tuning/evaluation.py` (shared with exercise 04):
  - `retrieve` (the 79 chunks into in-memory Chroma, top 4 per question);
  - `format_checks`;
  - `evaluate` (answer, time, Module 2 `assess` per question);
  - `summarize` (faithful/judged, cited answers, wrong, mixed, and correct refusals, citation-first answers, answers within three sentences, seconds per answer).
- `models.missing_ollama_models`.
- `01-when-to-fine-tune/when_to_fine_tune.py`:
  - qwen2.5:1.5b and llama3.1:8b through Module 2's `generate`; the judge is set to llama3.1:8b;
  - exits 1 with `ollama pull` lines or "Ollama is not running";
  - writes `results.json` with a summary and per-question rows for each model.
- Live run: exit 0, 5 min 0 s.

  | | qwen2.5:1.5b | llama3.1:8b |
  |---|---|---|
  | Faithful | 12/15 | 16/18 |
  | Cited answers | 15/18 | 18/18 |
  | Wrong refusals | 3 | 0 |
  | Mixed refusals | 4 | 0 |
  | Correct refusals | 1/1 | 1/1 |
  | Starts with a citation | 18 | 0 |
  | Within three sentences | 5/19 | 19/19 |
  | Seconds per answer | 1.12 | 2.35 |

  This matches the spike's gap.
- Bug found in the first output: refused answers that also cite were counted as cited answers (18/18). A RED test ("5/6" vs "4/6") pinned it; the fix excludes answers containing NOT_IN_SOURCES. Summaries were recomputed from the recorded rows (answers unchanged).
- Checks: RED on both new test files (missing module and file), then GREEN 28 passed, 1 skipped. CI-like isolated env: 27 passed, 2 skipped. Module 6: 48 passed.
- Risk: none (new files; one new function in models.py).

L7 (2026-12-08): "Tell agy CLI to do task 3.3", then "Try to tell Copilot CLI to do task 3.3" — T5, delegated:
- agy 1.5.25 in print mode did nothing. `--mode auto` was unavailable (AppArmor blocks unprivileged user namespaces), and headless mode auto-denied the first shell command. The user switched to the Copilot CLI.
- Copilot CLI 1.0.120 ran with per-run rules:
  - allowed: `shell(uv:*)`, `shell(mktemp:*)`, and writes only to `02-training-set/**` and `tests/test_training_set.py`;
  - denied: state-changing git commands, `rm`, and `uv add/remove/lock/sync/pip`.
- Run 1 stopped: `mkdir` was not allowed (the parent's omission), and `ollama ps` was denied. The parent created the empty folder and resumed the same session with `shell(mkdir:*)`. Run 2 finished in 21 min.
- Delivered `02-training-set/training_set.py`, `train.jsonl`, `validation.jsonl`, `generation-settings.json`, and `tests/test_training_set.py` (12 tests, including a planted copy of an evaluation question being dropped). It reuses `models`, `evaluation.retrieve` and `format_checks`, and Module 2's `generate`/`build_messages`.
- Copilot's RED: collection failed on the missing module, then on `No module named 'rag'`. GREEN: 12 passed.
- Exercise counts:
  - 79 chunks, 21 evaluation sources excluded, 58 used;
  - 174 answerable → 164 kept (8 refused, 1 bad citation, 1 over three sentences);
  - 58 unanswerable → 13 kept (45 answered by the teacher);
  - 177 after the chat template; deduplication 177 → 177;
  - split 160/17 by chunk (52/6 chunks);
  - contamination dropped 11 training and 0 validation pairs; 78 questions in the 0.65-0.75 review band;
  - final: 149 training pairs (137 answerable, 12 unanswerable) and 17 validation pairs (16 answerable, 1 unanswerable).
- Parent review:
  - the diff touched only the allowed files;
  - re-ran the tests: 40 passed, 1 skipped; the isolated env gave 39 passed, 2 skipped (Module 6: 48 passed, as Copilot reported);
  - 0 chunks in both sets, and 0 evaluation questions verbatim;
  - all 166 `text` fields equal `models.prompt_text(...)` followed by the answer, so training matches inference;
  - deleted Copilot's two `/tmp` scratch files.
- Open: refusals are 13/166 (7.8%), so refusal behaviour may be under-trained; decide before or at T6.
- Risk: none (new files).

L8 (2026-12-08): "Yes, go ahaed." (train on the set as it is, 13/166 refusals) — T6, labs 276817c:
- `03-lora/lora.py`:
  - SFTTrainer with the prompt-completion format (loss on the answer only), LoRA from `models.LORA_SETTINGS`;
  - float32, batch 1 with accumulation 2, gradient checkpointing, seed 0;
  - 5 epochs, evaluating and checkpointing every 25 steps, then loading the best model at the end;
  - re-evaluates the kept model and exits 1 unless its loss is the lowest on the curve;
  - unloads Ollama's models first;
  - writes `adapter/` (74 MB safetensors plus PEFT's auto-generated README), `results.json`, and `loss-curves.svg` (pure SVG, no matplotlib);
  - `STEPS>0 PRECISION=...` runs a timing-only comparison into `results.json`.
- `models.py`: fp16 is back in `PRECISIONS` (the design's lesson 3 compares it), GPU only.
- Bug caught by a 12-step smoke run: exercise 02 stores `messages` as [user, assistant], so the answer was also in the prompt (loss 0.04 at step 5, eval loss 0.0000, token accuracy 1.0). A RED test with the real row shape pinned it; the fix drops the assistant message from the prompt. The re-run smoke was realistic: 0.90 → 0.68, eval 0.63.
- Full run: exit 0, 17 min 12 s.
  - 18,464,768 of 1,562,179,072 parameters trainable (1.18%); 375 steps at 2.41 s per step; about 200 s per epoch; peak GPU memory 6.91 GB.
  - Validation loss 0.5958 at step 25, lowest 0.5727 at step 50 (kept), then rising to 1.2101 at step 375 (rise 0.6374) while training loss falls toward 0.
  - The kept checkpoint re-evaluates to 0.5727, the lowest. Chart checked visually.
- Precision comparison over 20 steps:

  | Precision | Seconds per step | Peak memory |
  |---|---|---|
  | fp32 | 2.47 | 6.89 GB |
  | fp16 | 5.42 | 6.93 GB |
  | nf4 | 3.22 | 2.25 GB |

  nf4 counts 907M total parameters, because 4-bit weights are packed two per byte, so its 2.04% trainable share is not comparable.
- Checks: RED (missing exercise; fp16 rejected; prompt with the answer), then GREEN: 47 passed, 1 skipped.
- Risk: none. New files, plus a widened `check_settings` whose existing cases are still tested.

L9 (2026-12-08): "Go ahead with task 3.5" — T7, labs 5b1d068:
- `04-evaluating/evaluating.py`:
  - The base model (adapter off) and the adapter generate on the GPU first, in fp32 with greedy decoding; the GPU is then freed, and llama3.1:8b answers and judges.
  - Module 6's `score` plus `format_rate` (new in `evaluation.py`, with `score_answers`).
  - `baseline.json` comes from the adapter's scores, with Module 6's tolerances plus format 0.1.
  - The `check` subcommand runs Module 6's `report`/`compare` against Module 7's baseline and needs no model.
  - 10 general prompts are judged side by side twice with the order swapped; a model wins only when both orders agree.
  - Format-leak detection uses a stricter citation pattern, because Module 2's `cited_numbers` counts `list[0]` (a bug caught by a test).
  - Also writes `outputs-base.json`, `outputs-adapter.json`, and `results.json`.
- Live run: exit 0, 9 min 4 s, peak 6.43 GB.

  | | base | adapter | llama3.1:8b |
  |---|---|---|---|
  | Faithful | 5/9 | 9/15 | 16/17 |
  | Cited answers | 9/18 | 16/18 | 18/18 |
  | Wrong refusals | 9 | 2 | 0 |
  | Mixed refusals | 5 | 0 | 0 |
  | Correct refusals | 1/1 | 1/1 | 1/1 |
  | Starts with a citation | 4 | 0 | 0 |
  | Within three sentences | 15/19 | 13/19 | 19/19 |
  | format_rate | 0.6842 | 0.6842 | 1.0 |
  | Recall@5 | 0.7222 | 0.7222 | 0.7222 |
  | Seconds per answer | 1.3 | 4.15 | 2.36 |

  - Retrieval is identical across the three models.
  - The gate passes on the adapter's run and fails on the base model's run (cited_answer_rate 0.5000 < 0.8333 - 0.06).
  - General prompts: adapter wins 1, base wins 3, ties 6; no task-format leaks in either model.
- Findings for lesson 4:
  - The adapter fixed refusals and citations (wrong refusals 9 → 2, mixed refusals 5 → 0, starts with a citation 4 → 0, cited answers 9/18 → 16/18).
  - It did not reach llama3.1:8b's faithfulness (60% vs 94%).
  - Its answers are longer (69 words on average vs 50 for the teacher and 29 for the base model), so 6/19 run past three sentences and answers take 4.15 s. The lowest-validation-loss checkpoint (step 50, about 0.67 epoch) may not have learned brevity yet.
  - The fp32 transformers base model behaves worse than the Ollama Q4 `qwen2.5:1.5b` in exercise 01 (5/9 vs 12/15 faithful, 9 vs 3 wrong refusals), with the same prompt but a different runtime and decoding stack.
  - With the 13 refusal examples, the 1 unanswerable question is still refused, and wrong refusals fell, so under-training refusals did not show here.
- Checks:
  - RED: missing file; `score_answers`/`format_rate` missing.
  - Fixed two inverted expectations in the side-by-side test (the test's error).
  - GREEN: 62 passed, 1 skipped; isolated env 61 passed, 2 skipped.
  - `check` CLI: adapter exit 0, base exit 1, also without torch. A test pins this on the committed outputs. Module 6: 48 passed.
- Risk: none. New files, plus additions to `evaluation.py` (summarize gains `format_rate`; existing tests pass).

L10 (2026-12-08): "Go ahead with task 3.6" — T8:
- `05-serving/serving.py`:
  - Merges on the CPU (fp32 then fp16), runs llama.cpp b13075 `convert_hf_to_gguf.py` (f16), `llama-quantize` Q4_K_M, and `convert_lora_to_gguf.py` (with `--base` from config-only `snapshot_download`).
  - The Modelfiles copy the TEMPLATE and SYSTEM of Ollama's qwen2.5:1.5b (from `/api/show`) and set `PARAMETER num_predict 200`. It creates `module7-qwen-cited` (merged) and `module7-qwen-cited-adapter` (ADAPTER on qwen2.5:1.5b).
  - Measures each model loaded alone (load time, memory from `/api/ps`, mean/median/p95 seconds per answer, repeating answers), judges with llama3.1:8b, and runs exercise 04's `check` against the adapter's baseline.
  - Intermediate files go to a temporary folder, removed in `finally`. It prints download commands when llama.cpp is missing (`LLAMA_CPP_DIR`).
- Run 1 (no cap): exit 0, but 31 s per answer for the merged model.
  - Cause: the quantized models looped on a repeated sentence until the context was full (2/19 merged, 1/19 adapter route; up to 36,409 words; median 0.9 s).
  - The fp32 adapter in exercise 04 never looped and never reached its 200-token cap, so 4-bit quantization introduced the loops.
  - Fix, test-first: `num_predict` 200 (parity with exercise 04), a `repeats_itself` count, and a `latency` summary (mean/median/p95). Also dropped `ollama_load_duration_s`, which was always 0.
- Run 2: exit 0, 7 min 2 s.
  - Steps: merge 8.2 s, convert 4.8 s, quantize 12.4 s, adapter convert 2.5 s, create 2.4 s and 0.1 s.
  - Sizes: merged f16 3.10 GB, GGUF f16 3.09 GB, Q4_K_M 0.99 GB, adapter GGUF 37 MB (safetensors 74 MB).
  - 7.216 GB of intermediates removed; the work folder is gone. Both Ollama models answer all 19.

  | | merged Q4 | adapter on Q4 | llama3.1:8b |
  |---|---|---|---|
  | Memory | 1.41 GB | 1.41 GB | 5.46 GB |
  | Load | 0.99 s | 1.27 s | 1.61 s |
  | Seconds per answer (mean/median/p95) | 1.03/0.90/1.66 | 1.40/1.44/2.53 | 2.28/2.31/3.34 |
  | Repeating answers | 2 | 0 | 0 |

  | | fp32 adapter (exercise 04) | merged Q4 | adapter on Q4 |
  |---|---|---|---|
  | Faithful | 9/15 | 7/17 | 5/18 |
  | Cited | 16/18 | 17/18 | 18/18 |
  | Wrong refusals | 2 | 1 | 0 |
  | Within three sentences | 13/19 | 16/19 | 11/19 |
  | format_rate | 0.6842 | 0.8421 | 0.5789 |

- Gate against the adapter's baseline: merged fails (faithfulness 0.4118 < 0.60 - 0.12); the adapter route fails (faithfulness 0.2778, format 0.5789).
  - Run 1 had passed the merged model at 8/15 faithful, so with 19 questions the merged result sits at the tolerance edge.
  - The design's expectation that the evaluation "shows that quantization kept the quality" does not hold for faithfulness. Citations and refusals held. Open decision.
- Checks: RED (missing file; then 4 RED for cap/repeats/latency), then GREEN: 72 passed, 1 skipped; isolated env 71 passed, 2 skipped.
- Risk: none (new files). Two Ollama models are left on the machine, as designed.

L11 (2026-12-08): "Go with option 2, add Q8_0" — T8 follow-up, labs 5db4e43:
- `serving.py` now quantizes to `QUANTIZATIONS = ("Q4_K_M", "Q8_0")` and creates `module7-qwen-cited-q4_k_m` and `module7-qwen-cited-q8_0` (plus `-adapter`). A test covers the names (RED, then GREEN: 73 passed, 1 skipped; isolated env 72 passed, 2 skipped).
- Run 3: exit 0, 9 min 10 s.
  - Q8_0 quantize 3.5 s, 1.647 GB; 8.862 GB of intermediates removed; all answers non-empty.

  | | Q4_K_M | Q8_0 | adapter on Q4 | llama3.1:8b |
  |---|---|---|---|---|
  | Memory | 1.41 GB | 2.07 GB | 1.41 GB | 5.46 GB |
  | Load | 1.01 s | 1.28 s | 1.30 s | 1.61 s |
  | Median s per answer | 0.90 | 1.05 | 1.44 | 2.26 |
  | p95 s per answer | 1.66 | 1.31 | 2.25 | 3.19 |
  | Repeating answers | 2 | 0 | 0 | 0 |

  | | fp32 (exercise 04) | Q4_K_M | Q8_0 | adapter on Q4 |
  |---|---|---|---|---|
  | Faithful | 9/15 | 7/17 | 13/16 | 5/18 |
  | Cited | 16/18 | 17/18 | 16/18 | 18/18 |
  | Wrong refusals | 2 | 1 | 2 | 0 |
  | Within three sentences | 13/19 | 16/19 | 19/19 | 11/19 |
  | format_rate | 0.6842 | 0.8421 | 1.0 | 0.5789 |

  - Gate: Q8_0 passes; Q4_K_M and the adapter route fail. The Q4_K_M numbers are identical to run 2, so the result is reproducible.
  - Q8_0 scoring above the fp32 transformers run matches exercise 04's finding that the transformers runtime scores lower than Ollama for the same weights; with 19 questions, one answer is about 5 points.
- `design.md` "Serving through Ollama" now records both levels and the measured result, and recommends Q8_0.
- Removed the stale Ollama model `module7-qwen-cited` and its `outputs-module7-qwen-cited.json`.

L12 (2026-12-08): "Go with 3.7" — T9, labs ea75ef7:
- README Section 9 "Module 7 setup: fine-tuning" covers: the Ollama models, with the llama3.1:8b judge rationale from the spike (llama3.2 6/18 against 14/17); the GPU needs (03 and 04 only; about 7 GB peak); the `fine-tuning` group and its pins, plus llama.cpp b13075 with download commands; disk (about 25 GB at the peak); per-exercise times and settings; the CPU-only time for 03 (65 s per example from the spike, so about 13 h for 5 epochs and 3 h for 1); the gate commands; and the exercise 05 models.
- Also: 5 coverage-matrix rows, the layout entry, and the CI paragraph.
- CI (`tests.yml`) adds Module 7 tests, plus the gate `check` on `04-evaluating/outputs-adapter.json` and on `05-serving/outputs-module7-qwen-cited-q8_0.json`.
- `lora.py`'s `save_adapter` drops PEFT's empty model card (RED test, then GREEN); `03-lora/adapter/README.md` was removed. serving.py's docstring now says about 9 GB of intermediates.
- Checks:
  - All relative README links resolve.
  - Every CI step ran locally in `uv run --isolated --locked` (default groups only, as `uv sync --locked`): Module 7 73 passed, 2 skipped; Module 4 18; Module 5 33; Module 6 48; Module 6 gate exit 0; both Module 7 gate checks exit 0; base outputs exit 1, as expected; the workflow YAML parses.
- Pending: the task's "passes on a labs pull request" check needs a push, which is the user's decision. 3.7 stays unticked in tasks.md until then.

L13 (2026-12-08): "Push the labs branch", then "YEs" (open the PR):
- Labs branch pushed; PR #8 opened: https://github.com/carrizoja/becoming-an-ai-engineer-labs/pull/8
- CI run 48193474257, job `deterministic`: pass in 1m49s. All steps succeeded: Modules 4-7 tests, Module 6 gate, and the Module 7 gates on the adapter and Q8_0 recorded outputs. 3.7 ticked.

L14 (2026-12-08): "Merged" — labs PR #8 merged as 851bd2b. Local labs main is fast-forwarded; the feature branch is deleted locally and on the remote. CI on main at 851bd2b: success.

L15 (2026-12-08): "Go ahead with task 4.1" — T10, course 00deb09:
- Added `modules/en/fine-tuning.mdx` (number 7) and lessons `when-to-fine-tune` (order 1) and `building-a-training-set` (order 2), both with `languages: ["python"]` and `accessPaths: "ollama"`.
- Numbers come from labs `01-when-to-fine-tune/results.json`, `02-training-set/generation-settings.json`, and the jsonl files (train 149 = 137 + 12, validation 17 = 16 + 1).
- Finding stated in lesson 2: the training set keeps "Why does a large language model sometimes give different answers to the same prompt?", which asks the same as evaluation question 1 at similarity 0.707 (in the review band, not dropped). Lesson 4 should mention it when discussing question 1.
- Design said lesson 2 checks a sample of pairs with the faithfulness judge; exercise 02 does not do this, so the lesson does not claim it (the format filter and the teacher's 16/18 from lesson 1 are cited instead).
- e2e:
  - course-home `test.fail()` removed (now passes);
  - the curriculum list marker is narrowed to `/es/` (`/` passes now);
  - Spanish-availability gets `test.fail()` until 5.1-5.2;
  - the last-lesson check gets `test.fail()` until 4.4 (the Module 6 precedent, c0b0097).
- Checks: `npm test` 163 passed (32 files); `npm run build` 0 errors, 0 warnings, and the module and lesson pages built; `npx playwright test` 60 passed, including 3 expected failures.

Next: T11 (OpenSpec 4.2, lessons 3-4).

L16 (2026-12-08): "Go ahead with task 4.2" — T11, course c153fad:
- Added lessons `lora-fine-tuning` (order 3, readingTime 8) and `evaluating-the-fine-tuned-model` (order 4, readingTime 9), `accessPaths: "ollama"`, `languages: ["python"]`.
- Numbers from labs `03-lora/results.json` (trainable 18,464,768 / 1,562,179,072 = 1.18%; 375 steps, 2.41 s/step, 1010.5 s, peak 6.91 GB; validation lowest 0.5727 at step 50, 1.2101 at 375; precision table fp32 2.47/6.89, fp16 5.42/6.93, nf4 3.22/2.25; adapter 73,911,112 bytes) and `04-evaluating/results.json` (table in L9; average words 28.6/69.2/50.5; general prompts base 3, adapter 1, ties 6; base gate FAIL on cited_answer_rate, re-run with `check` on `outputs-base.json`).
- Lesson 4 mentions the question-1 near-duplicate (the adapter answers it faithfully; the base model refused it).
- Wording corrected after checking the code: exercise 03 keeps only the lowest-loss checkpoint (`load_best_model_at_end`, temporary checkpoints), so the brevity hypothesis is stated as untested rather than given as an exercise step; CI runs on pull requests and pushes to `main`; fp16 is mixed precision over float32 weights (`models.py`).
- Design said "QLoRA ... 33% more time" (spike); the lesson uses the exercise's 20-step numbers (30%).
- Checks: `npm test` 163 passed; `npm run build` 0 errors, both pages built; `npx playwright test` 60 passed, including the same 3 expected failures.

L17 (2026-12-08): "Go with 4.3" — T12, course c9871ba:
- Added lesson `serving-the-adapter` (order 5, readingTime 9), `accessPaths: "ollama"`, `languages: ["python"]`.
- Numbers from labs `05-serving/results.json` (steps, sizes, 8.862 GB removed; serving table; quality table and gate exit codes) and the first uncapped run in L10 (31 s per answer, up to 36,409 words). Gate failures re-run with `check`: Q4_K_M faithfulness 0.4118 < 0.60 - 0.12; adapter route faithfulness 0.2778 and format 0.5789 < 0.6842 - 0.10; Q8_0 passes.
- Wording checked: Q4_K_M described as "mostly 4-bit" (0.99 GB for 1.54B parameters is above 4.5 bits per weight); Q8_0 above the float32 adapter is attributed to the runtime difference lesson 4 found, not to quantization.
- All five Module 7 exercise URLs return 200 on the labs repository's `main`.
- Checks: `npm test` 163 passed; `npm run build` 0 errors, page built; `npx playwright test` 60 passed, including the same 3 expected failures.

Next: T13 (OpenSpec 4.4, navigation e2e checks).

L18 (2026-12-09): "Yes, go ahead." — T13, course 522e779:
- Updated the last-published-lesson check to open `serving-the-adapter`, link to `/modules/fine-tuning`, point back to `evaluating-the-fine-tuned-model`, and assert that no next link exists.
- Added the Module 6-to-7 transition from `deploying-the-mcp-server` to `when-to-fine-tune`.
- Check: `npm run test:e2e` reported 60 passed, including both navigation checks. The only expected failures are the two Module 7 Spanish curriculum checks left for tasks 5.1-5.2.
- Risk: none (test-only navigation expectations).

Next: T14 (OpenSpec 5.1, Spanish translations).

L19 (2026-12-09): T14, course 9908870, 2f213e9:
- Added the Spanish Module 7 page and all five Spanish lessons, with neutral terminology aligned to the earlier modules and `sourceHash` values recorded for every source.
- Kept code blocks, commands, paths, URLs, numbers, model names, and exercise frontmatter aligned with the English sources.
- Removed the expected-failure marker from the Spanish lesson-availability check.
- Checks: focused translation/content Vitest suite 15 passed; `npm run build` built 102 pages with 0 errors (3 deprecation hints and the known large-chunk warning); the targeted Spanish-availability Playwright check passed.
- Investigation: the first focused Vitest run failed because the Codex sandbox suppressed output from nested Node/Astro child processes. Running the exact command with child-process permission passed without code or test changes.
- Risk: none (passive translated content and removal of an expected-failure marker after the check passed).

Next: T15 (OpenSpec 5.2, publish Module 7 on the Spanish curriculum list).

L20 (2026-12-09): T15, course ef6b9ea:
- Removed the final `test.fail` marker from the published-curriculum test.
- Checks: `grep -rn "test.fail" tests/e2e` returned no matches; the English and Spanish curriculum Playwright checks both passed (2 passed).
- Risk: none (test expectation enabled after the translated curriculum passed).

Next: T16 (OpenSpec 6.1, full integration verification and GitHub Pages base-path crawl).

L21 (2026-12-09): T16:
- `npm run build`: exit 0; 102 pages built, 0 errors, 3 deprecation hints, and the known Vite warning for a chunk larger than 500 kB.
- `npm test`: 32 files and 163 tests passed.
- `npm run test:e2e`: 60 tests passed with no expected-failure markers remaining.
- GitHub Pages build with `BASE_PATH=/becoming-an-ai-engineer`: exit 0; 102 pages built.
- The throwaway crawler was kept outside the repository. Its probe detected both an injected link outside the base path and an injected missing target. The real crawl checked 1,328 root-relative `href`/`src` references across 102 HTML pages and found 0 broken links.
- Removed the scratch builds, crawler, and probe directories.
- Risk: none (verification and task bookkeeping only).

Next: leave T17/OpenSpec 6.2 pending until the course branch is merged and deployed.

L22 (2026-12-09): "Yes, use a feature-branch chain" — publication:
- Draft tracker PR #21 targets `main` and carries the OpenSpec proposal.
- Child PRs are ordered and depend on their immediate predecessor: #22 spike (113 lines), #23 labs record and e2e scaffold (285), #24 English lessons 1-4 (377), #25 serving and navigation (140), #26 Spanish module and lessons 1-2 (160), and #27 Spanish lessons 3-5 plus final verification (327 before this log entry).
- Split the original 445-line Spanish translation commit into two cohesive commits, 9908870 and 2f213e9, without rewriting the original `feat/module-7-fine-tuning` branch.
- The repository has no PR template, approved-issue workflow, or `type:*` labels; the chain follows the repository's existing PR convention and includes explicit dependency diagrams and review budgets.
- GitHub reported no automated checks for these branches. Local verification remains the evidence in L21.

Next: review and integrate PRs #22-#27 in order, then merge tracker #21. After deployment, complete T17/OpenSpec 6.2.

L23 (2026-12-09): Delivery and close.
- The tracker #21 was merged into `main` first, and then #22-#27 were each merged into their stacked feature-branch base, not into `main`. Afterwards `main` held only the proposal.
- User chose to retarget; by then #26-#27 were already merged, so the chain landed through one new PR, #28, from `feat/module-7-fine-tuning-06-spanish-completion` to `main` (18 files, merge commit 4494fbd).
- Checked the tip before merging: build exit 0; Vitest 32 files, 163 passed; Playwright 60 passed. Playwright has to run on a fresh preview at port 4399, because another project's `astro dev` held port 4321 and `reuseExistingServer` picked it up (most checks failed against it).
- The live site showed "Módulo 7: Módulo 7: Ajuste fino": the Spanish module title repeated the prefix the site adds (the handoff in `odd/handoffs/` gave the title with its prefix). Fixed in PR #29 (1ab8d8d), title "Ajuste fino", with a unit test that rejects prefixed module titles (RED on this title, then Vitest 164 passed, build exit 0, Playwright 60 passed).
- 6.2 on the live site after the 1ab8d8d deploy: the module page and all five lessons return 200 in English and Spanish, with no pending or outdated translation notice; the Spanish titles read "Módulo 7: Ajuste fino"; all five exercise links return 200 on labs `main`.
- Synced the `course-catalog` delta ("Published curriculum" now lists Module 0 through Module 7) and archived the change to `openspec/changes/archive/2026-12-09-module-7-fine-tuning`; `openspec validate --specs` 5 passed.
- Risk: none (content fix with a test, spec and task bookkeeping).

Feature complete.
