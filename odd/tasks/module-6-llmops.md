# Module 6: LLMOps

Objective: apply the OpenSpec change `module-6-llmops` across the course and labs repositories. Branch: `feat/module-6-llmops` in both. Delivery: `ask-on-risk`; test runners: the commands specified by each OpenSpec task.
Forecast: over 400 authored changed lines across 17 tasks; local work-unit commits only, with publishing left to the user.

## Specs

S1. Module 6 covers LLMOps: "LLMOps (Recommended)" was chosen for "Which topic should Module 6 cover?"

S2. Propose the module: "Let's start Module 6, propose it"

S3. Implement task by task as the user directs.

S4. Treat `openspec/changes/module-6-llmops/` (proposal, design, tasks) as the implementation source of truth.

## Tasks

- T1 (OpenSpec 1.1; S3-S4) — inline — pending
- T2 (OpenSpec 2.1; S3-S4) — inline — pending
- T3-T9 (OpenSpec 3.1-3.7; S3-S4) — inline — pending
- T10-T13 (OpenSpec 4.1-4.4; S3-S4) — inline — pending
- T14-T15 (OpenSpec 5.1-5.2; S3-S4) — inline — pending
- T16-T17 (OpenSpec 6.1-6.2; S3-S4) — inline — pending

## Log

L1 (2026-12-07): "Let's start Module 6, propose it" — topic chosen: "LLMOps (Recommended)". Change `module-6-llmops` created on branch `feat/module-6-llmops` and validated (proposal, course-catalog delta spec, design, tasks). Five lessons: tracing with OpenTelemetry and a local Phoenix; latency and cost; caching (exact and semantic); regression evals in CI; deploying the MCP server as a container. Phoenix docs checked on 2026-12-07: `phoenix serve` runs locally without an account, and the OpenInference MCP instrumentor propagates trace context from client to server. The labs repository has no CI yet, so task 3.5 adds its first workflow (Risk item 5: delivery/CI).

Next: task 1.1 (spike).
