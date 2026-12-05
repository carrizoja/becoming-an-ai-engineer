# Proposal

## Why

Agents are the next step after the tools and retrieval the course has already built. Module 1 taught one tool-calling loop, and Module 3 left agents and retrieval as a tool (`create_agent`, LangGraph) for a later module. Job posts for AI engineers now name agents and LangGraph next to RAG. Module 4 turns Module 2's retriever into a tool that an agent decides when to call, then measures whether letting the model drive retrieval helps or hurts, on the same corpus and labelled questions.

## What Changes

- Publish **Module 4: AI Agents**, five lessons in English and Spanish:
  1. From tool call to agent loop: what makes code an agent (a model in a loop with tools, state, and a stop condition), workflows versus agents, and a hand-written loop that extends Module 1's.
  2. Retrieval as a tool: Module 2's retriever exposed as a search tool. The agent chooses whether to search, what to search for, and when to search again. It is measured against Module 2's fixed retrieve-then-answer pipeline on the same 19 questions.
  3. Agents with LangGraph: the same agent with LangChain's `create_agent`, which runs on LangGraph, and as an explicit LangGraph graph, compared with the hand-written loop on the same tools and questions.
  4. Evaluating agents: score the trajectory as well as the final answer (tool choice, arguments, step count, success), with a labelled agent task set and the failure modes it catches.
  5. Guardrails for agents: step limits, human approval before a tool with side effects, and prompt injection that arrives through a tool result.
- In the labs repository (`carrizoja/becoming-an-ai-engineer-labs`):
  - Add `module-04-ai-agents` with five Python exercises that import Module 2's `rag` package through a bootstrap module, as Module 3 does.
  - Add a labelled agent task set. Each task records the expected tools, a step budget, and the expected answer source.
  - Add LangGraph to the README coverage matrix.
- The course home lists Module 4 after Modules 0-3.

Out of scope:
- Multi-agent systems and agent-to-agent protocols.
- Hosted agent platforms (LangSmith, LangGraph Platform).
- A TypeScript agent lesson: Module 1 already covered the AI SDK's multi-step loop.
- Long-term memory stores.
- MCP servers.
- A new site playground.

## Capabilities

### New Capabilities

None. Module 4 is course content and labs, and uses site features that already exist.

### Modified Capabilities
- `course-catalog`: "Published curriculum" adds Module 4 (AI Agents).

## Impact

- **Site:**
  - New MDX content: 5 lessons in each of the 2 languages, plus the module pages.
  - The published-curriculum, course-home, and last-lesson navigation e2e checks are updated for five modules.
  - No new components.
- **Labs repository:**
  - New pinned Python dependency: `langgraph`. `langchain`, `langchain-ollama`, and `langchain-chroma` are reused at Module 3's pins.
  - Module 2's `rag` package is imported, never copied.
- **Learners:** the exercises run with Ollama alone. `llama3.2` may be too weak for multi-step tool use, so the spike picks the chat model (see design.md). Learners can use their own key through LiteLLM or LangChain's provider packages.
