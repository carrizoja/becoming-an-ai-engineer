# Tasks

## 1. Spike

- [x] 1.1 Spike in the labs repository against local Ollama. Fill in the "Spike checklist" section of `design.md`:
  - Pin `arize-phoenix`, `openinference-instrumentation-langchain`, `openinference-instrumentation-mcp`, and the OpenTelemetry packages they need, together with Module 4's and Module 5's pins; confirm `uv sync` resolves them.
  - Confirm one question to Module 4's `create_agent` agent, with `search_course` loaded from Module 5's server over stdio, produces one trace in a local Phoenix that contains the agent, the model calls, the tool call, and the server's search; record whether the MCP context propagation works across the stdio boundary.
  - Measure the 19 questions with tracing off and on; record time per question for both, and whether token usage metadata is available from `langchain-ollama`.
  - Confirm LangChain's SQLite cache applies to `ChatOllama` calls inside `create_agent`; record the time for a repeated run.
  - Time one question with `llama3.1:8b` on a CPU-only GitHub Actions runner (or a local CPU-only run as a stand-in), to decide whether the lesson reports it as an option.
  - Confirm Module 5's course server builds and runs in a Docker image and answers over Streamable HTTP from the host on `127.0.0.1`, with Ollama in Compose or on the host.

## 2. Site: published curriculum

- [x] 2.1 Update the published-curriculum and course-home e2e checks for seven modules (Module 6: "LLMOps" / "LLMOps"). Mark the curriculum check as expected to fail until task 5.2, and the course-home check until task 4.1; verify `npm run test:e2e` shows them as expected failures.

## 3. Labs: Module 6 exercises (labs repository)

- [x] 3.1 Add `module-06-llmops` with its bootstrap module (importing Module 2's `rag`, Module 4's agent code, and Module 5's course server) and shared tracing setup, with tests; verify the tests pass and Module 5's tests still pass.
- [x] 3.2 Add exercise `01-tracing`: one traced question across the agent and the MCP server; verify it exits 0, prints the span tree with durations, and stops Phoenix and the server at the end.
- [x] 3.3 Add exercise `02-latency-and-cost`: the 19 questions with token counts, p50 and p95 latency, time to first token, the time breakdown, tracing overhead, and the priced cost; verify it exits 0 and saves `results.json`.
- [ ] 3.4 Add exercise `03-caching`: LangChain's model cache hitting only the first model call (and why, from the cache keys), the exact answer cache and embedding cache on two runs, and the semantic cache's wrong hit; verify it exits 0, the second run's answers equal the first's, and the wrong hit is printed with its similarity.
- [ ] 3.5 Add exercise `04-regression-gate` with `baseline.json`, the gate script, the deterministic tests, and `.github/workflows/` running them; verify the gate passes on the baseline, fails on the injected regression, and the workflow passes on a labs pull request.
- [ ] 3.6 Add exercise `05-deploying-the-server`: the Dockerfile, the Compose file, the health check, JSON logs, graceful shutdown, and the tagged deploy and rollback; verify it exits 0, the server is reachable only on `127.0.0.1`, and every container it started is stopped at the end.
- [ ] 3.7 Update the labs README: the Module 6 setup, pinned versions, how to run Phoenix, Docker, and the gate, and the LLMOps coverage-matrix rows; verify every link resolves to an existing folder.

## 4. Module 6 lessons (English)

- [ ] 4.1 Write the Module 6 module page (slug `llmops`, at `/modules/llmops`) and lessons 1-2 (Tracing an agent; Latency and cost), with exercises declared (`languages: ["python"]`); remove the expected-failure marker from the course-home check; verify `npm run build`, the content-collection tests, and the course-home check pass, and every number matches the exercise output.
- [ ] 4.2 Write lessons 3-4 (Caching; Regression evals in CI); verify the build passes and every number matches the exercise output.
- [ ] 4.3 Write lesson 5 (Deploying the MCP server; `services: ["docker"]`); verify the build passes, every number matches the exercise output, and every Module 6 exercise link resolves in the labs repository.
- [ ] 4.4 Update the last-lesson navigation e2e check to Module 6's last lesson, and the cross-module check from Module 5's last lesson to Module 6's first; verify `npm run test:e2e`.

## 5. Translation

- [ ] 5.1 Translate the Module 6 page and the five lessons to Spanish with `sourceHash` recorded, using the terms from the Module 2-5 translations and keeping code blocks identical; remove the expected-failure marker from the Spanish-availability check; verify the translation workflow test and that check pass.
- [ ] 5.2 Remove the expected-failure marker from the published-curriculum check; verify it passes.

## 6. Integration

- [ ] 6.1 Run the build, Vitest, and Playwright suites, and crawl the GitHub Pages base-path build for broken internal links; verify all pass and 0 links are broken.
- [ ] 6.2 After merge and deploy, open Module 6 on the live site in English and Spanish; confirm every lesson loads with no translation notice and every exercise link resolves.

## Workflow follow-up

- Merge the labs branch before ticking 4.3, because the lessons link to its folders on `main`.
- Task 5.1 makes the `/es/` curriculum check pass, so do 5.1 and 5.2 together.
- Free port 4321 before running `npm run test:e2e`, or Playwright reuses whatever server holds it.
- Archive the change with `/opsx:archive` after 6.2.
