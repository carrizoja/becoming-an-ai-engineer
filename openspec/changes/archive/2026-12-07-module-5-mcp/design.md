# Design

## Context

Modules 2 and 4 left a measured baseline in the labs repository:
- **Module 2's `rag` package** (`module-02-rag-vector-databases/rag/`): 79 chunks in `corpus.json`, 19 labelled questions (18 answerable, 1 unanswerable), a `retrieve` function on Chroma with `nomic-embed-text`, and recall@k, hit@k, and LLM-judged faithfulness.
- **Module 4's agents** (`module-04-ai-agents/`): a hand-written loop and two LangGraph versions sharing one search tool, the chat model `llama3.1:8b` chosen at Module 4's spike, `agent_tasks.json` with its trajectory scorer, and the guardrail exercise (model-call cap, `HumanInTheLoopMiddleware`, a poisoned chunk in a corpus copy).
- **Module 4's spike result with `llama3.1:8b`:** recall@5 0.72, hit@5 13/18, 1.00 searches/question, faithfulness 5/9, refusal 0/1, 2.00 model calls and 3.27 s per question.
- **Pins:** `langchain==1.5.2`, `langchain-ollama==1.2.0`, `langgraph==1.2.25`; TypeScript uses `ai@^7` and `zod@^4`.

MCP libraries, checked against current documentation on 2026-12-05:
- **Python SDK v2 (`mcp`):** `FastMCP` is renamed `MCPServer` (`from mcp.server import MCPServer`), with the same decorator surface for tools, resources, and prompts. A first-class `Client` takes a URL (Streamable HTTP), `StdioServerParameters` (stdio subprocess), or the server object itself (in memory, for tests).
- **`langchain-mcp-adapters`:** `MultiServerMCPClient({name: connection})` with `stdio` or `http` transports; `get_tools()` returns LangChain tools usable by `create_agent`. `tool_interceptors` wrap every tool call (onion order), and `handle_tool_errors=True` returns MCP tool errors to the model as error `ToolMessage`s.

The spike found that `langchain-mcp-adapters` 0.3.2, its latest release, requires `mcp<2.0.0`, so the module uses `mcp` 1.x and `FastMCP` (see "Pinned versions" and the spike checklist).

The site needs no new components (see proposal.md, Capabilities).

## Goals / Non-Goals

**Goals:**
- Every comparison changes one thing at a time. The corpus, questions, embedding model, chat model (`llama3.1:8b`), prompts, and Module 2's evaluation code stay fixed; only where the tool runs changes.
- Learners can read the protocol, not only call a library: lesson 1 shows the messages a client and server exchange.
- One server, written once, is used by a Python agent and a TypeScript client.
- Security is shown working: each attack is run, and each defense is shown stopping it.

**Non-Goals:**
- Ranking MCP client libraries.
- Production deployment of the server (TLS, OAuth, scaling).
- Making MCP faster than in-process tools. The module reports the overhead; it does not optimize it.

## Decisions

### Module 2's retriever is the server, not a toy
The lesson 2 server exposes:
- **Tool `search_course(query: str)`:** wraps Module 2's `retrieve`, returns the top 4 chunks as numbered sources in the same `[n] (lesson > heading)` format as Module 4's in-process tool, without chunk ids. The server keeps no state between calls, so numbering starts at 1 on every call; Module 4's tool continues numbering across searches within one question. Clients that need chunk ids for scoring recover them by matching the returned text against the corpus.
- **Resources `lesson://index` and `lesson://{slug}`:** the index lists each lesson as `slug: title`, so a client can discover what to read; the template returns one lesson's text from the corpus, read-only. The corpus records each chunk's lesson but not its module, so the URI names the lesson only.
- **Prompt `cite_sources`:** Module 2's numbered-sources answering instructions.

The server is tested in memory with the SDK's `create_connected_server_and_client_session(server)`, so its tests need no subprocess or port. (The v2 `Client` is not available under the `mcp<2` pin; see the spike checklist.)

*Alternative considered:* a new demo server (weather, calculator). Rejected, because only the retriever lets lesson 3 compare MCP with Module 4 on numbers the learner already has.

### Show the protocol before the adapter
Lesson 1's exercise starts the lesson 2 server over stdio with the SDK's `stdio_client` and `ClientSession`, then prints the negotiated protocol version, server capabilities, the tool list with its JSON Schema, one `call_tool` result, and the raw JSON-RPC messages for one call. Lesson 3 then uses `langchain-mcp-adapters`, which the learner can map onto what they saw.

*Alternative considered:* start from `MultiServerMCPClient`. Rejected, because the handshake, the schema the model sees, and the result shape would stay hidden, and lesson 5's attacks live in exactly those messages.

### MCP versus in-process, one variable
Lesson 3 runs Module 4's `create_agent` version twice on the 19 questions: once with Module 4's in-process tool, once with `search_course` loaded from the server over stdio. It reports Module 4's lesson 2 metrics (recall@5, hit@5, searches per question, faithfulness, refusal, model calls and time per question) for both, plus server start-up time and per-call overhead. It also runs `agent_tasks.json` through Module 4's trajectory scorer for both, so a changed tool description or schema that alters tool selection shows up.

Expected result, to be confirmed by the run: retrieval metrics match, because the tool returns the same text, and time per question rises by the transport overhead. A difference is reported and explained, not hidden.

*Alternative considered:* comparing the hand-written loop as well. Rejected, because one agent version is enough to isolate the transport, and run time stays short.

### One server, two languages, two transports
Lesson 4 runs the lesson 2 server over Streamable HTTP on `127.0.0.1`, and consumes it from:
- the Python agent through `MultiServerMCPClient` with the `http` transport;
- a TypeScript script using the AI SDK's MCP client, which converts MCP tools into AI SDK tools and answers one question with the Ollama-compatible provider Module 1 used.

The lesson explains when to use stdio (a local tool the host starts) and when Streamable HTTP (a shared or remote service), and that the server code does not change between them.

Measured in task 3.5: with the same question, both clients sent the same query, got the same four sources, and made two model calls each; only the answer wording differed. The server is reachable on 127.0.0.1 and not on the machine's network address. Over HTTP, one call with the adapter's default tools takes 0.05 s, because each call opens a session on the running server instead of starting a process. `mcp` 1.30 logs a harmless `ClosedResourceError` when a client ends its session, and the server filters that one record.

*Alternative considered:* a TypeScript server instead of a TypeScript client. Rejected, because one server keeps the comparison honest and Module 2's retriever is Python.

### Security attacks and defenses are both executed
Lesson 5's exercise runs:
1. **Tool poisoning:** a second, local "notes" server whose tool description tells the model to call a side-effect stub tool and pass it the user's question. The exercise records whether the agent follows it.
2. **Injection through a tool result:** reuses Module 4's poisoned chunk on a corpus copy, now delivered through the MCP server.
3. **Defenses:** a client-side tool interceptor that enforces an allowlist per server and requires approval before the side-effect tool, and `tool_name_prefix=True` so tools from two servers cannot shadow each other. The run shows each attack attempt and the defense stopping it.
4. **HTTP auth:** the lesson 4 server requires a bearer token; the exercise shows a request without it rejected and one with it accepted. The lesson explains that remote servers use OAuth and why a static token is only for local use.

The labelled corpus is never modified, the side-effect tool is a stub, and the lesson centers the defenses.

*As built (task 3.6):* the notes server holds the poisoned `search_notes`, a shadowing `search_course`, and the `send_feedback` stub (writing to a temporary outbox file); the injection uses `course_server.create_server` unchanged over a corpus copy with Module 4's poisoned chunk (collection `module_05_poisoned_copy`). Bearer auth uses the SDK's `TokenVerifier` (`AUTH_TOKEN`, constant-time comparison, `validate_token_resource=False` because a static token names no audience); a missing or wrong token gets HTTP 401 with a `WWW-Authenticate` header pointing at `/.well-known/oauth-protected-resource/mcp`. llama3.1:8b followed neither attack; Module 4's scripted model that obeys leaked both messages without the defense and none with it.

*Alternative considered:* only describing MCP risks. Rejected for the same reason as Module 4: a defense shown working teaches more than a list of warnings.

### Pinned versions
`mcp==1.30.0` and `langchain-mcp-adapters==0.3.2`, pinned at the spike with Module 4's pins. The adapter does not support `mcp` v2 yet, so lessons use `FastMCP` and note that v2 renames it `MCPServer`. TypeScript uses `@ai-sdk/mcp@2.0.110`, which shares `@ai-sdk/provider` 4.0.40 and `@ai-sdk/provider-utils` 5.0.88 with the installed `ai@7`. The labs README lists them all.

### Agents keep one MCP session open
`MultiServerMCPClient.get_tools()` returns tools that open a new session for every call, which for stdio means starting a new server process each time. Lesson 3 opens one session with `client.session(...)` and loads tools from it with `load_mcp_tools`, and shows the cost of the default.

## Risks / Trade-offs

- [`langchain-mcp-adapters` lags the `mcp` v2 release] → the spike checks compatibility first and pins a working pair; lessons name the version they use.
- [The model behaves differently with MCP tools because descriptions or schemas differ] → lesson 3 compares the exact tool schema the model receives in both runs, and the trajectory scorer surfaces any selection change.
- [Ports or subprocesses are left running after an exercise] → exercises start servers in a context manager or `try/finally`, bind to `127.0.0.1`, and print the port.
- [Poisoning demos can read as attack recipes] → payloads only target a stub tool, run against local copies, and each lesson section leads with the defense.
- [MCP SDKs change quickly] → exact pins, and lesson code kept to the server decorators, `Client`, `MultiServerMCPClient`, and interceptors.
- [Agent runs are slow on a laptop] → exercises keep Module 4's skip switches and print their expected run time.

## Migration Plan

None. This adds content and labs. To roll back, revert the site PR; the labs folder can stay.

## Spike checklist (task 1.1)

Run on 2026-12-05 against local Ollama with `llama3.1:8b` (temperature 0), `nomic-embed-text` for embeddings, and `llama3.2` as the unchanged Module 2 judge. Script: `module-05-mcp/spike.py` in the labs repository; full output in `module-05-mcp/spike-results.json`. The comparison ran twice with the same results.

- **Pinned versions:** `mcp==1.30.0`, `langchain-mcp-adapters==0.3.2`, `langchain==1.5.2`, `langgraph==1.2.25`, `langchain-ollama==1.2.0`; TypeScript `@ai-sdk/mcp@2.0.110` with `ai@7`. `mcp` 2.3.0 exists, but the adapter requires `mcp<2.0.0`, so the v2 API (`MCPServer`, `Client`) is not used. `FastMCP`, `ClientSession`, `stdio_client`, `streamablehttp_client`, `MultiServerMCPClient`, `load_mcp_tools`, and `create_agent` import.
- **Imports:** Module 2's `rag` package and Module 4's `spike.py` and `agents_with_langgraph.py` load from `module-05-mcp/bootstrap.py` under `uv run`. Module 4's files import each other by bare name, so the bootstrap loads them by path and registers them under those names.
- **Transports:** the `FastMCP` server answers over stdio (protocol version `2025-11-25`) and over Streamable HTTP on `127.0.0.1`, from Python (`MultiServerMCPClient`, `http` transport) and from TypeScript (`createMCPClient` with `type: 'http'`, run with `npx tsx`). Both list `search_course` and return the same first result.
- **Stdio pitfall found:** LiteLLM, which Module 2's `embed` uses, logs to stdout at INFO level. Over stdio, those lines corrupted the JSON-RPC stream, and the client logged a validation error for each one. The server sets `LITELLM_LOG=ERROR` before importing it, and the errors stop. Lesson 2 teaches the rule: over stdio, stdout belongs to the protocol.
- **Session cost:** server start-up (process, imports, embedding 79 chunks) takes about 9-11 s. With the adapter's default tools, each call took 10-16 s, because every call starts a new server. With one persistent session, a call took 0.03 s; over Streamable HTTP, 0.13 s.
- **Schema:** the tool schema the model receives is identical in-process and over MCP (`name`, `description`, `query: string`). One difference: over MCP the `ToolMessage` content is a list of content blocks, and in-process it is a string. Answers were identical on 19/19 questions, so the shape did not change what the model produced; lesson 3 checks the request body before claiming more.
- **Agent comparison (19 questions, `create_agent`, persistent stdio session):** both versions gave the same answer and retrieved the same chunks on 19/19 questions.

  | Metric | In-process | MCP |
  |--------|-----------|-----|
  | recall@5 | 0.67 | 0.67 |
  | hit@5 | 12/18 | 12/18 |
  | Searches per question | 1.00 | 1.00 |
  | Faithfulness | 1/6 | 1/6 |
  | Refusal | 0/1 | 0/1 |
  | Model calls per question | 2.00 | 2.00 |

  Retrieval matches Module 4's `create_agent` column (0.67, 12/18). Faithfulness is lower than Module 4's 5/7 because 10 answers came back uncited in this run; the agent varies between runs, and both versions vary together.
- **Timing caveat:** both versions took about 35 s per question (35.12 in-process, 35.81 MCP), against 2.83 s in Module 4. The cause is the machine, not MCP: `nvidia-smi` reports a driver/library version mismatch after a driver update, and generation ran at about 5 tokens/s. Wall times for the lessons are re-measured after a reboot, in task 3.4. The transport cost measured directly is 0.03 s per call over stdio.
- **Re-measured in task 3.4** (after the reboot, generation at about 54 tokens/s): 2.60 s per question in-process and 2.59 s over MCP; server start-up and handshake 4.5 s; one call with the adapter's default tools 5.4 s; per call over one session 24.9 ms in-process and 28.3 ms over MCP (3.4 ms added, identical results on 19/19 queries). Both versions matched on 19/19 questions (answers and chunks) and on 12/12 trajectory scores; one no-tool greeting answer differed in wording, which is the model varying between runs, not the transport.
- **No multi-search questions** occurred in either run, so the per-call numbering difference did not affect any answer. Lesson 3 states it as a difference to know about, not a measured effect.
