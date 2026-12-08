# Module 6: LLMOps

Objective: apply the OpenSpec change `module-6-llmops` across the course and labs repositories. Branch: `feat/module-6-llmops` in both. Delivery: `ask-on-risk`; test runners: the commands specified by each OpenSpec task.
Forecast: over 400 authored changed lines across 17 tasks; local work-unit commits only, with publishing left to the user.

## Specs

S1. Module 6 covers LLMOps: "LLMOps (Recommended)" was chosen for "Which topic should Module 6 cover?"

S2. Propose the module: "Let's start Module 6, propose it"

S3. Implement task by task as the user directs.

S4. Treat `openspec/changes/module-6-llmops/` (proposal, design, tasks) as the implementation source of truth.

## Tasks

- T1 (OpenSpec 1.1; S3-S4) — inline — done (labs 53fba7c; course: design.md spike checklist)
- T2 (OpenSpec 2.1; S3-S4) — inline — done (see L4)
- T3 (OpenSpec 3.1; S3-S4) — inline — done (see L5)
- T4 (OpenSpec 3.2; S3-S4) — inline — done (see L6)
- T5 (OpenSpec 3.3; S3-S4) — inline — done (see L7)
- T6 (OpenSpec 3.4; S3-S4) — inline — done (see L8)
- T7 (OpenSpec 3.5; S3-S4) — inline — done: labs cc207cb, b09f60f; CI passed on labs PR #7 (see L9-L10)
- T8-T9 (OpenSpec 3.6-3.7; S3-S4) — inline — pending
- T10-T13 (OpenSpec 4.1-4.4; S3-S4) — inline — pending
- T14-T15 (OpenSpec 5.1-5.2; S3-S4) — inline — pending
- T16-T17 (OpenSpec 6.1-6.2; S3-S4) — inline — pending

## Log

L1 (2026-12-07): "Let's start Module 6, propose it" — topic chosen: "LLMOps (Recommended)". Change `module-6-llmops` created on branch `feat/module-6-llmops` and validated (proposal, course-catalog delta spec, design, tasks). Five lessons: tracing with OpenTelemetry and a local Phoenix; latency and cost; caching (exact and semantic); regression evals in CI; deploying the MCP server as a container. Phoenix docs checked on 2026-12-07: `phoenix serve` runs locally without an account, and the OpenInference MCP instrumentor propagates trace context from client to server. The labs repository has no CI yet, so task 3.5 adds its first workflow (Risk item 5: delivery/CI).

L2 (2026-12-07): "/opsx:apply" — task 1.1 in progress, nothing committed yet. Labs worktree on `feat/module-6-llmops` from `a9bc2f5`. Pins added (resolve with all existing pins; only `tenacity` 9.2.1 -> 9.1.4): `arize-phoenix==20.6.0`, `arize-phoenix-otel==0.17.3`, `openinference-instrumentation-langchain==0.1.91`, `openinference-instrumentation-mcp==2.1.9`, `langchain-community==0.4.2` (for `SQLiteCache`). Files: `module-06-llmops/spike.py` (phases in child processes), `module-06-llmops/spike_traced_server.py`. Findings from 2-question probes:
- One trace across agent and MCP server needs three things: register tracing before importing LangChain/the adapter; in the server, rebind `mcp.server.fastmcp.server.stdio_server` to the instrumented `mcp.server.stdio.stdio_server` (FastMCP keeps the unwrapped one, so the server never extracts `traceparent`); on the client, a tool interceptor passed to `load_mcp_tools(..., tool_interceptors=[...])` that makes OpenInference's `get_current_span()` current with `trace.use_span` (the LangChain instrumentor does not set the current context, so nothing was injected). Result: one trace per question: LangGraph > model/ChatOllama > tools > search_course > retrieve. `register(verbose=False)` is required in the server: stdout is the protocol.
- Exact LLM cache only hits the agent's first step: the MCP adapter gives each tool-result text block a fresh `"id": "lc_<uuid>"`, and langchain-core adds `"total_cost": 0` to cache hits (`chat_models.py`, "We zero out cost on cache hits"); both enter the next step's key. Design change needed for lesson 3: a cache with a normalized key, or caching tool results and embeddings.
- `ChatOllama(num_gpu=0)` loads the model on the CPU and Ollama reuses that copy for later requests until unloaded (`keep_alive: 0`); the spike now unloads before and after. CPU-only one question about 46-64 s vs about 3.5 s on the GPU.
- Token usage is reported on every model call (about 919 input and 97 output tokens per question in the probe); tracing added about 0.05 s per question in the 2-question probe.
Pending: the full 19-question spike run (started in the background; output `/tmp/claude-1000/s/434821247475/scratchpad/spike-full.log` and `module-06-llmops/spike-results.json`), the Docker check, filling design.md's spike checklist, updating design.md's caching decision, and committing.

L3 (2026-12-07): T1 done. Full run, 19 questions: 3.13 s/question untraced vs 3.08 s traced (noise), answers 19/19 identical; 19 traces with agent and server search; usage on 38/38 model calls (~998 in / 82 out tokens per question); LLM cache passes 3.06/2.35/2.37 s, rows 38/57/76 (second model call never hits); CPU-only 57.9 s vs 5.8 s GPU. Docker: 892 MB image, server must bind 0.0.0.0 inside the container, published on 127.0.0.1:8765 only; Ollama in Compose (CPU) must have `nomic-embed-text` before the server starts (it indexes at startup and exits otherwise); ready 11 s, search over Streamable HTTP 29 ms, SIGTERM stop 1.2 s exit 0; logs are Rich, not JSON. design.md checklist filled; caching decision, lesson 5 Compose wording and pins updated; tasks 3.4 and proposal caching line aligned. Labs commit 53fba7c (not pushed).

L4 (2026-12-07): "Go with task 2.1" — e2e checks expect seven modules: course home adds "Module 6: LLMOps" linking to `/modules/llmops` (slug chosen here, noted in task 4.1), expected to fail until 4.1; published curriculum adds "Module 6: LLMOps" / "Módulo 6: LLMOps", expected to fail until 5.2. Run on port 4399 (4321 held by music-course): 40 passed, with the course-home and both curriculum checks as expected failures.

L5 (2026-12-07): "Go with task 3.1" — labs: `module-06-llmops/bootstrap.py` (Module 2 `rag`, Module 4 spike via `load_module4`, Module 5 `course_server` via `load_course_server`; also `load_module2_evaluation`, which Module 4's spike imports from `bootstrap`), `tracing.py` (`phoenix()` context manager, `register_tracing`, `use_instrumented_stdio`, `tool_span_interceptor`, `span_tree`/`format_tree`/`fetch_traces`), `traced_server.py`, tests. Finding: importing `phoenix.otel` already imports FastMCP, which is why FastMCP keeps the unwrapped `stdio_server`; design.md corrected. Tests: Module 6 10 passed (span tree, interceptor, trace id across a real stdio server, and lost without the rebind); Module 5 33 passed.

L6 (2026-12-07): "Go with 3.2" — labs exercise `module-06-llmops/01-tracing/tracing_an_agent.py`: starts Phoenix, registers tracing, answers one question (env `QUESTION`) with the agent over the traced stdio server, reads spans back, prints the tree; `KEEP_PHOENIX=1` keeps the UI open; reports server start-up apart from answer time. Run: exit 0, one trace with 8 spans (LangGraph > model > ChatOllama, tools > search_course > retrieve, model > ChatOllama), Phoenix and server stopped (0 processes, ports 6006/4317 free). Timings were slow (model 6.5 s + 15.9 s) because an LM Studio `llama-server` held 5.2 GB of GPU memory and Ollama put only 4.4 of 5.9 GB of llama3.1:8b on the GPU; `results.json` not committed: regenerate on a free GPU before lesson 1 (4.1) cites it. Tests: Module 6 14 passed.

L7 (2026-12-07): "I closed LM-Studio" — GPU free, llama3.1:8b fully on GPU. Exercise 01 rerun: 3.4 s question (model 0.87 s + 2.46 s, search 33 ms); results committed (labs 4926f38). Task 3.3: labs `module-06-llmops/02-latency-and-cost/` (`latency_and_cost.py`, `prices.json`). Prices checked 2026-12-07 from the official pages, verbatim: Claude Haiku 5.5 $0.10/$0.50 per M (prompts up to 100k), Claude Sonnet 5.5 $2/$10 (platform.claude.com/docs/en/about-claude/pricing); gpt-6.2-astra $8/$40 (up to 272K; developers.openai.com/api/docs/pricing). Gemini left out: its page fetch was truncated. Full run (2 min 21 s, exit 0, no processes left): ~998 in / 82 out tokens, p50 2.87 s, p95 3.71 s, first answer token p50 1.53 s, model 97.9% / search 0.9% / transport 0.3% / agent 1.0%, untraced 2.58 vs traced 2.67 s, answers 19/19 equal; at 300,000 questions/month: $42.24, $844.89, $3,379.58. Tests: Module 6 20 passed.

L8 (2026-12-07): "push and go for 3.4" — both branches pushed (`feat/module-6-llmops`, course and labs). Labs `module-06-llmops/03-caching/caching.py`. Similarity probe (nomic-embed-text): "Roughly how many characters is one token of Spanish text?" 1.000 against the English question (wrong hit), word-order paraphrases 0.996-0.998, "brainstorming or creative writing" 0.757; threshold 0.95. Full run (2 min 53 s, exit 0): model cache 0/19 hits of 38 calls per pass, answers 19/19 equal, key differences `[2].kwargs.usage_metadata.total_cost` None -> 0 and `[3].kwargs.content[0].id` lc_ uuid; answer cache 2.83 -> 0.0 s, 19/19 equal; embedding cache 0.39 -> 0.002 s; semantic: paraphrase hit 0.9983, Spanish wrong hit 1.0000 (cached "about 4 characters" vs agent's actual `NOT_IN_SOURCES`), unrelated miss 0.7566. `langchain-community` now warns it is being sunset: lesson 3 should say so. Tests: Module 6 26 passed.

L9 (2026-12-07): "Go with 3.5" — labs `module-06-llmops/04-regression-gate/` (`regression_gate.py` with `live`, `live --inject-regression`, `live --update-baseline`, `check <outputs.json>`; `baseline.json`, `recorded-outputs.json`, `recorded-regression.json`) and `.github/workflows/tests.yml` (pull_request + push to main, contents: read, ubuntu-24.04, actions/checkout@v7.0.1, astral-sh/setup-uv@v10.4.2 with uv 0.13.10 and Python 3.12, `uv sync --locked`, Modules 4-6 tests in separate commands, gate `check` on recorded outputs). Module 6's `bootstrap.load_module4()` now returns (spike, LangGraph exercise) like Module 5's, so Module 5's `run_mcp_agent`/`run_from_messages` are reused; exercises 01-03 updated and smoke-run (exit 0). Live baseline matches Module 5's MCP results exactly (recall 0.6667, 12/18, faithfulness 5/7, refusal 0/1). Injected regression (tool description "Look up today's weather forecast for a city."): tool calls 1.0 -> 0.5, recall 0.6667 -> 0.2778, faithfulness 0.7143 -> 0.5; gate exit 1. Reverted live run: identical to baseline, gate passed (exit 0). Review: whole-branch candidate stopped `lens_context_budget_exceeded` (6,023 lines incl. uv.lock); narrowed to cc207cb, user granted, lenses risk+reliability, review-8902467a79e380f8 approved and acknowledged (authority burned). Advisory findings fixed in b09f60f: cited_answer_rate counted answerable refusals (rose under regression) -> now answerable cited answers only (0.3889 baseline, 0.2222 regression, fails); refusal_rate removed (baseline 0, could never fail); score() rejects empty/foreign outputs; bootstrap test checks the LangGraph exercise. Not addressed: R1 suggestion to pin actions by commit SHA (workflow has contents: read, no secrets, pull_request trigger). Tests: Module 6 36 passed.

L10 (2026-12-07): user chose "Push and open draft PR". Labs pushed; draft PR #7 (https://github.com/carrizoja/becoming-an-ai-engineer-labs/pull/7). Workflow run 47972860809 (pull_request): success in 81 s; every step passed (install, Modules 4-6 tests, gate on recorded outputs). 3.5 ticked.

Next: task 3.6.
