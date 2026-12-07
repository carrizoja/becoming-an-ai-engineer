# Proposal

## Why

Modules 2-5 built and measured a retriever, an agent, and an MCP server, but only as scripts run by hand on one machine. AI engineering jobs ask for the work that keeps such a system healthy once others depend on it: seeing what each run did, knowing what it costs and how long it takes, avoiding repeated work, catching regressions before they merge, and shipping the service reproducibly. Module 6 applies those practices to the Module 4 agent and the Module 5 MCP server, measured on the same 19 labelled questions, so every change is compared with numbers the learner already has.

## What Changes

- Publish **Module 6: LLMOps**, five lessons in English and Spanish:
  1. Tracing an agent: OpenTelemetry spans for the agent, its model calls, and its MCP tool call, viewed in a local Phoenix server, with one trace that crosses from the agent into the MCP server.
  2. Latency and cost: per-question token counts, p50 and p95 latency, time to first token, where the time goes (model, retrieval, transport), and what the same run would cost on hosted models, priced from a pinned price table.
  3. Caching: an exact cache, first on model calls (where an agent's changing conversation defeats it) and then on answers and embeddings, measured for hit rate and time saved on a repeated run, and a semantic cache shown with the wrong answers it can return.
  4. Regression evals in CI: Module 2's and Module 4's metrics turned into a gate with a committed baseline and tolerances, deterministic tests with a scripted model in GitHub Actions, and the live gate run locally before merging.
  5. Deploying the MCP server: a container image, Docker Compose with Ollama, configuration through environment variables, a health check, structured logs, graceful shutdown, and a versioned image that can be rolled back.
- In the labs repository (`carrizoja/becoming-an-ai-engineer-labs`):
  - Add `module-06-llmops` with five Python exercises. They import Module 2's `rag` package, Module 4's agent code, and Module 5's course server through a bootstrap module, as Modules 3-5 do.
  - Add the repository's first GitHub Actions workflow, which runs the deterministic tests and the regression gate with the scripted model.
  - Add LLMOps rows to the README coverage matrix and a Module 6 setup section.
- The course home lists Module 6 after Modules 0-5.

Out of scope:
- Hosted observability or evaluation platforms that need an account (LangSmith, hosted Phoenix, Langfuse Cloud).
- Deploying to a cloud provider, Kubernetes, TLS, and OAuth. Lesson 5 stops at a container running locally and explains what a cloud deployment adds.
- Fine-tuning and model serving beyond Ollama.
- Running the live LLM evaluation inside GitHub Actions.
- A new site playground.

## Capabilities

### New Capabilities

None. Module 6 is course content and labs, and uses site features that already exist.

### Modified Capabilities
- `course-catalog`: "Published curriculum" adds Module 6 (LLMOps).

## Impact

- **Site:**
  - New MDX content: 5 lessons in each of the 2 languages, plus the module pages.
  - The published-curriculum, course-home, and last-lesson navigation e2e checks are updated for seven modules.
  - No new components.
- **Labs repository:**
  - New pinned Python dependencies, chosen at the spike: Phoenix and the OpenInference instrumentors for LangChain and MCP, plus the OpenTelemetry packages they need. LangChain, LangGraph, `mcp`, and `langchain-mcp-adapters` are reused at Module 4's and Module 5's pins.
  - A Dockerfile and a Compose file for the MCP server.
  - A first CI workflow in `.github/workflows/`, which runs on pull requests.
  - Module 2's `rag` package, Module 4's agent code, and Module 5's server are imported, never copied.
- **Learners:** the exercises run with Ollama alone, using `llama3.1:8b` and `nomic-embed-text`. Phoenix runs locally with no account; lesson 5 needs Docker. Nothing listens beyond `localhost`.
