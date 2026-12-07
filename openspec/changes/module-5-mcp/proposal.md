# Proposal

## Why

Module 4 built agents whose tools live in the same Python process, and left MCP servers out of scope. The Model Context Protocol (MCP) is how tools, data, and prompts are now shared between agents and hosts (Claude, IDEs, LangChain, the AI SDK), and AI engineer job posts name it next to agents and RAG. Module 5 moves Module 2's retriever behind an MCP server, consumes it from Module 4's agent and from TypeScript, and measures what the protocol boundary changes and what it newly exposes.

## What Changes

- Publish **Module 5: Model Context Protocol (MCP)**, five lessons in English and Spanish:
  1. What MCP is: the integration problem it solves, hosts, clients, and servers, the three server primitives (tools, resources, prompts), the two transports (stdio and Streamable HTTP), and one raw client session that lists and calls a tool.
  2. Building an MCP server: Module 2's retriever as a `search_course` tool, the course lessons as resources, and Module 2's citation prompt as an MCP prompt, tested in memory with the SDK's client.
  3. Agents as MCP clients: Module 4's agent loads its tools from the MCP server instead of in-process functions, and is measured against Module 4's in-process agent on the same 19 questions.
  4. Remote MCP and TypeScript: the same server over Streamable HTTP, consumed from a TypeScript AI SDK client, so one server serves two languages.
  5. MCP security: tool poisoning through tool descriptions, prompt injection through tool results, allowlisting and approval with a client-side interceptor, and a bearer token on the HTTP server.
- In the labs repository (`carrizoja/becoming-an-ai-engineer-labs`):
  - Add `module-05-mcp` with four Python exercises and one TypeScript exercise. The Python exercises import Module 2's `rag` package and Module 4's agent code through a bootstrap module, as Modules 3 and 4 do.
  - Add MCP to the README coverage matrix.
- The course home lists Module 5 after Modules 0-4.

Out of scope:
- Publishing an MCP server to a registry or hosting it publicly.
- OAuth authorization flows. Lesson 5 uses a static bearer token and explains where OAuth fits.
- Sampling, elicitation, and other client features beyond tools, resources, and prompts.
- Multi-agent systems and agent-to-agent protocols.
- A new site playground.

## Capabilities

### New Capabilities

None. Module 5 is course content and labs, and uses site features that already exist.

### Modified Capabilities
- `course-catalog`: "Published curriculum" adds Module 5 (Model Context Protocol).

## Impact

- **Site:**
  - New MDX content: 5 lessons in each of the 2 languages, plus the module pages.
  - The published-curriculum, course-home, and last-lesson navigation e2e checks are updated for six modules.
  - No new components.
- **Labs repository:**
  - New pinned Python dependencies: `mcp` and `langchain-mcp-adapters`. `langchain`, `langchain-ollama`, and `langgraph` are reused at Module 4's pins.
  - New pinned TypeScript dependency for the AI SDK's MCP client, chosen at the spike.
  - Module 2's `rag` package and Module 4's agent code are imported, never copied.
- **Learners:** the exercises run with Ollama alone, using Module 4's chat model (`llama3.1:8b`). Nothing listens beyond `localhost`. Learners can use their own key through LiteLLM or LangChain's provider packages.
