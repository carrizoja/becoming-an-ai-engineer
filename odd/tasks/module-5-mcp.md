# Module 5: Model Context Protocol (MCP)

Objective: apply the OpenSpec change `module-5-mcp` across the course and labs repositories. Branch: `feat/module-5-mcp` in both; labs worktree: `~/Projects/ai-engineer-course-labs-worktrees/module-5-mcp`. Delivery: `ask-on-risk`; test runners: the commands specified by each OpenSpec task.
Forecast: over 400 authored changed lines across 16 tasks; local work-unit commits only, with publishing left to the user.

## Specs

S1. Module 5 covers MCP: "MCP (Recommended)" was chosen for "Which topic should Module 5 cover?"

S2. Propose the module: "Let's start Module 5, propose it"

S3. Implement task by task as the user directs, starting with: "Run 1.1"

S4. Treat `openspec/changes/module-5-mcp/` (proposal, design, tasks) as the implementation source of truth.

## Tasks

- T1 (OpenSpec 1.1; S3-S4) — inline — complete — labs `6e704a1` + `e57b0b1` (review findings R1, R4 fixed); course `f4bcad9`, `1e1fcf7`; full spike exited 0 twice; review approved and acknowledged (lineage review-42152213b6ee11d7)
- T2 (OpenSpec 2.1; S3-S4) — inline — complete — `6101118`
- T3 (OpenSpec 3.1; S3-S4) — inline — complete — labs `9f68e4d`
- T4 (OpenSpec 3.2; S3-S4) — inline — complete — labs `270fdcb` + `98e6aee` (review findings fixed); review of `9f68e4d`..`270fdcb` approved and acknowledged (lineage review-c7796462c5234c4f)
- T5 (OpenSpec 3.3; S3-S4) — inline — complete — labs `4a489db`
- T6 (OpenSpec 3.4; S3-S4) — inline — complete — labs `5893251`
- T7-T16 (OpenSpec 3.5-6.2; S4) — pending

## Log

L1 (2026-12-05): "Let's start Module 5, propose it" — topic chosen: "MCP (Recommended)". Change `module-5-mcp` created and validated.

L2 (2026-12-05): "Run 1.1". Spike results are in `design.md` (Spike checklist). Findings: the adapter requires `mcp<2`, so `mcp==1.30.0` with `FastMCP`; LiteLLM stdout logging corrupts stdio (fixed with `LITELLM_LOG=ERROR`); the adapter's default tools start a new stdio server per call (10-16 s), so agents use one persistent session (0.03 s per call); in-process and MCP agents identical on 19/19 questions. Environment blocker for wall times: NVIDIA driver/library version mismatch (reboot needed) left generation at about 5 tokens/s; wall times are re-measured in task 3.4.

L3 (2026-12-05): "Run 2.1". Course-home and published-curriculum e2e checks now expect six modules; Module 5 link slug chosen as `/modules/model-context-protocol` (task 4.1 must use it). `npm run test:e2e`: 40 passed, with the course-home check and both curriculum checks (`/`, `/es/`) as expected failures (`test.fail()`).

L4 (2026-12-05): "Go with 3.1". `course_server.py` now builds the server with `create_server(search, corpus)`: tool `search_course`, resource template `lesson://{slug}` (design changed from `lesson://{module}/{slug}`: the corpus has no module field), prompt `cite_sources` (Module 2's `INSTRUCTIONS`). Six in-memory tests (`create_connected_server_and_client_session`, fake search, no Ollama) pass. Live check with Chroma and Ollama: MCP text identical to Module 4's in-process tool on 3/3 queries; stdio process lists the tool, the template, and the prompt. Module 2 and 4 suites: 19 passed, 3 skipped.

L5 (2026-12-05): "Go ahead with 3.2". Exercise `01-what-mcp-is/what_mcp_is.py`: `stdio_client` + `ClientSession` with a stream tap that records JSON-RPC messages. Run exited 0 with empty stderr: server start and handshake 11.0 s (15.6 s on the first run), protocol `2025-11-25`, capabilities `tools`, `resources` (subscribe false), `prompts`, `experimental`; tool schema `query: string` (title `search_courseArguments`); 4 sources; 2 messages for the call (`tools/call` request id 2, response). Finding for lesson 1: FastMCP 1.x returns a `str` tool result twice, as a text block and as `structuredContent: {"result": ...}`. The server log level is now configurable (`LOG_LEVEL`, default INFO), because `FastMCP(log_level=...)` defaults to INFO and overrides `FASTMCP_LOG_LEVEL`. Module 5 tests: 8 passed (2 new for the tap and the preview).

L6 (2026-12-05): Review of labs `9f68e4d`..`270fdcb` (high: process_boundary; lenses resilience and reliability) granted, approved, and acknowledged. Advisory findings: R3-module4-parity-ignores-k (the test now checks both tools ask for K_TOOL chunks), R3-source-count-heuristic (the exercise counts `[n] (` headers with a regex), R4-log-level-validated-after-indexing (the server rejects a bad `LOG_LEVEL` before indexing: exit 1 in 3.7 s) fixed in `98e6aee`; R3-format-results-signature-change needs nothing (no callers outside Module 5). Tests: 8 passed; exercise exit 0 (10.5 s start, 4 sources).

L7 (2026-12-05): "Go with 3.3". Server gained the `lesson://index` resource (templates are not listed by `resources/list`, so clients had no way to discover slugs); design.md updated. Exercise `02-building-a-server/building_a_server.py` lists and uses each primitive over stdio, feeds the tool result into `cite_sources`, and prints the MCP Inspector commands. Run: exit 0, empty stderr, start 10.6 s, 4 sources, index of 10 lessons, `tokens-and-context-windows` 3953 characters, prompt message 2426 characters. The tool declares an `outputSchema` (`result: string`), which is why results also arrive as `structuredContent`. MCP Inspector pinned at `@modelcontextprotocol/inspector@2.18.0`: `--cli ... --method tools/list` listed the tool; the browser UI served HTTP 200 on 127.0.0.1:6274 with a token URL and closed its ports when stopped. Module 5 tests: 10 passed. Review assess: medium/under_budget.

L8 (2026-12-06): "Go with 3.4". After the reboot, `nvidia-smi` answers (GTX 1080 Ti, driver 580.196.07) and llama3.1:8b generates at 53.9 tokens/s. Exercise `03-agents-as-mcp-clients/agents_as_mcp_clients.py` runs Module 4's `create_agent` agent with the in-process tool and with `search_course` loaded from one persistent stdio session; it builds Module 4's `Run` from the MCP agent's messages and reuses Module 4's `answer_metrics`, `load_tasks`, `score_task`, `summarize`, and print helpers. Full run: exit 0, empty stderr, 376 s. Schemas identical. Server start-up and handshake 4.5 s; one call with default tools 5.4 s; per call 24.9 ms in-process, 28.3 ms MCP (3.4 ms added), identical results 19/19. Lesson 2 metrics identical for both: recall@5 0.67, hit@5 12/18, 19 questions searched, 1.00 searches/question, faithfulness 5/7, refusal 0/1, 2.00 model calls/question, 2.60 s vs 2.59 s per question. Trajectory metrics identical: tool selection 12/12, arg validity 9/9, in budget 12/12, steps 21/25, section 4/8, answer 6/12. Per item: 19/19 answers and chunks equal, 12/12 task scores equal, 11/12 task answers equal (the greeting differs in wording; no tool call involved). Results in `results.json`. Tests: Module 5 13 passed (3 new); Module 4 18 passed; Module 2 1 passed, 3 skipped. Module 4 and Module 5 suites must run separately (both define `bootstrap`; the base fails the combined run too). Review assess of labs `270fdcb`..`5893251`: medium/under_budget, no review started.

Next: task 3.5 (`04-remote-mcp`, Python over Streamable HTTP and a TypeScript client).
