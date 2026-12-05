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
- T4-T16 (OpenSpec 3.2-6.2; S4) — pending

## Log

L1 (2026-12-05): "Let's start Module 5, propose it" — topic chosen: "MCP (Recommended)". Change `module-5-mcp` created and validated.

L2 (2026-12-05): "Run 1.1". Spike results are in `design.md` (Spike checklist). Findings: the adapter requires `mcp<2`, so `mcp==1.30.0` with `FastMCP`; LiteLLM stdout logging corrupts stdio (fixed with `LITELLM_LOG=ERROR`); the adapter's default tools start a new stdio server per call (10-16 s), so agents use one persistent session (0.03 s per call); in-process and MCP agents identical on 19/19 questions. Environment blocker for wall times: NVIDIA driver/library version mismatch (reboot needed) left generation at about 5 tokens/s; wall times are re-measured in task 3.4.

L3 (2026-12-05): "Run 2.1". Course-home and published-curriculum e2e checks now expect six modules; Module 5 link slug chosen as `/modules/model-context-protocol` (task 4.1 must use it). `npm run test:e2e`: 40 passed, with the course-home check and both curriculum checks (`/`, `/es/`) as expected failures (`test.fail()`).

L4 (2026-12-05): "Go with 3.1". `course_server.py` now builds the server with `create_server(search, corpus)`: tool `search_course`, resource template `lesson://{slug}` (design changed from `lesson://{module}/{slug}`: the corpus has no module field), prompt `cite_sources` (Module 2's `INSTRUCTIONS`). Six in-memory tests (`create_connected_server_and_client_session`, fake search, no Ollama) pass. Live check with Chroma and Ollama: MCP text identical to Module 4's in-process tool on 3/3 queries; stdio process lists the tool, the template, and the prompt. Module 2 and 4 suites: 19 passed, 3 skipped.

Next: task 3.2.
