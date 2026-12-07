# Design

## Context

Modules 2-5 left a measured baseline in the labs repository (see proposal.md, Why):
- **Module 2's `rag` package:** 79 chunks in `corpus.json`, 19 labelled questions (18 answerable, 1 unanswerable), `retrieve` on Chroma with `nomic-embed-text`, and recall@k, hit@k, and LLM-judged faithfulness. Module 2's `embed` goes through LiteLLM.
- **Module 4's agents:** `create_agent` with `llama3.1:8b` at temperature 0, `agent_tasks.json` (12 tasks) with its trajectory scorer, and the scripted obeying model used to test guardrails.
- **Module 5's course server:** `course_server.create_server(search, corpus)` with `search_course`, `lesson://` resources, and `cite_sources`; stdio and Streamable HTTP on `127.0.0.1`; optional bearer token; `LOG_LEVEL`.
- **Module 5's measured run (task 3.4):** recall@5 0.67, hit@5 12/18, 1.00 searches and 2.00 model calls per question, faithfulness 5/7, refusal 0/1, 2.60 s per question; 28.3 ms per MCP call over one stdio session; 376 s for the full run on a GTX 1080 Ti.
- **Pins:** `langchain==1.5.2`, `langchain-ollama==1.2.0`, `langgraph==1.2.25`, `mcp==1.30.0`, `langchain-mcp-adapters==0.3.2`.
- **Labs repository:** no CI workflow exists yet. Module 2's exercises already use Docker Compose (pgvector, Weaviate).

Tracing, checked against current Phoenix documentation on 2026-12-07: `arize-phoenix` installs a local server started with `phoenix serve`; `phoenix.otel.register(auto_instrument=True)` sets up an OpenTelemetry tracer provider and activates every installed `openinference-instrumentation-*` package, including LangChain and MCP. The MCP instrumentor propagates trace context from client to server, so one trace can span both processes.

## Goals / Non-Goals

**Goals:**
- Every practice is measured on the same baseline: the corpus, questions, models, prompts, and Module 2's and Module 4's evaluation code stay fixed, and each lesson changes one thing.
- Everything runs on the learner's machine with no account: Phoenix, Ollama, and Docker are local, and nothing listens beyond `localhost`.
- Each practice is shown catching or preventing a real problem, not only configured: the trace finds the slow step, the cache shows a wrong hit, the gate fails on an injected regression, the deployment rolls back.

**Non-Goals:**
- Comparing observability vendors.
- Cloud deployment, scaling, TLS, and OAuth.
- Making the agent faster or cheaper beyond what caching shows. The module measures; it does not tune.

## Decisions

### Tracing with OpenTelemetry and a local Phoenix
Lesson 1 instruments Module 4's `create_agent` agent with OpenInference (LangChain and MCP instrumentors) and sends spans to a Phoenix server on `127.0.0.1`. The agent loads `search_course` from Module 5's server over stdio, and the server is instrumented too, so one question produces one trace with the agent, each model call, the tool call, and the server's search inside it. The exercise also reads the spans back from Phoenix (or from an in-memory exporter) and prints the span tree, so the lesson's numbers come from the run.

*Alternative considered:* LangSmith or Langfuse Cloud. Rejected, because both need an account; the course runs without one. Langfuse self-hosted needs several containers, against one `phoenix serve` process.

### Latency and cost from the trace data
Lesson 2 runs the 19 questions once with tracing on and reports, per question and in total: input and output tokens (from the model's usage metadata), p50 and p95 latency, time to first token (streamed), and the share of time spent in model calls, retrieval, and the MCP transport. It prices the same token counts with a pinned price table for two or three hosted models, so "free on Ollama" becomes a concrete monthly figure at a stated volume. Prices are pinned with their date, because they change.

*Alternative considered:* timing with `time.perf_counter` only. Rejected, because the spans already hold the breakdown, and the lesson should reuse lesson 1's instrumentation.

### Caching, exact and semantic
Lesson 3 adds an exact cache to the model calls (LangChain's SQLite cache) and to embeddings, runs the 19 questions twice, and reports the hit rate, time per question, and that the answers are identical. It then builds a small semantic cache (embedding similarity over past questions) and shows it returning a cached answer for a question that is similar but different, with the similarity threshold that caused it.

*Alternative considered:* only the exact cache. Rejected, because the semantic cache's failure mode is the lesson's point: caching trades freshness and correctness for speed.

### A regression gate with a baseline
Lesson 4 turns the existing metrics into a gate: a script runs the evaluation, compares it with a committed `baseline.json`, and fails when a metric drops beyond its tolerance. Two layers:
- **Deterministic, in CI:** pytest with the scripted model and the in-memory MCP server, plus the gate run on recorded outputs. A GitHub Actions workflow runs them on every pull request in under a few minutes, with no Ollama.
- **Live, locally:** the same gate with `llama3.1:8b`, run before merging a change to prompts, tools, or models.
The exercise injects a regression (a degraded tool description, as Module 4 showed can cost a hit) and shows the gate failing, then passing once it is reverted.

*Alternative considered:* running Ollama inside GitHub Actions. Rejected for the default path: CPU runners make `llama3.1:8b` too slow for a pull-request check. The spike measures it once and the lesson reports the number.

### Deploying the MCP server as a container
Lesson 5 packages Module 5's course server in a Docker image and runs it with Docker Compose next to Ollama: configuration through environment variables (`TRANSPORT`, `PORT`, `AUTH_TOKEN`, `LOG_LEVEL`), a health check, JSON logs on stdout, graceful shutdown on SIGTERM, a non-root user, and the port published on `127.0.0.1` only. Images are tagged with a version; the exercise deploys a second tag and rolls back to the first. The lesson explains what a cloud deployment adds (TLS, OAuth, scaling, secrets management) without doing it.

The server's code changes only where deployment needs it (for example, a health endpoint and JSON logging), and Module 5's exercises keep working unchanged.

*Alternative considered:* deploying to a free cloud tier. Rejected, because it needs an account and exposes the server beyond `localhost`.

### Pinned versions
Chosen at the spike with Module 4's and Module 5's pins: `arize-phoenix`, `openinference-instrumentation-langchain`, `openinference-instrumentation-mcp`, and the OpenTelemetry SDK they require. The labs README lists them all.

## Risks / Trade-offs

- [Instrumentation versions conflict with the LangChain or `mcp` pins] → the spike installs them together first and pins a working set; lessons name the versions.
- [Tracing adds overhead that changes the latency numbers] → lesson 2 measures the same run with tracing off and on, and reports the difference.
- [A cache hides a regression in the evaluation] → the gate and the evaluation runs disable caching, and lesson 3 says why.
- [The first CI workflow fails on GitHub for reasons not seen locally] → it runs only the deterministic tests, pins Python and `uv`, and is checked on a pull request before the lessons are written.
- [Price tables go out of date] → prices are pinned with their date and source, and the lesson says how to refresh them.
- [Containers or Phoenix are left running after an exercise] → exercises stop what they start in `try/finally`, bind to `127.0.0.1`, and print the ports.
- [Runs are slow on a laptop] → exercises keep Module 4's `MAX_QUESTIONS` and `MAX_TASKS` switches and print their expected run time.

## Migration Plan

None for the site. The labs repository gains its first CI workflow; to roll back, revert the labs PR. Module 5's server keeps its interface, so Module 5's exercises are unaffected.

## Spike checklist (task 1.1)

To be filled in by task 1.1.
