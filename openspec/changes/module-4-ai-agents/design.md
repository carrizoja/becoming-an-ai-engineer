# Design

## Context

Modules 2 and 3 left a measured baseline in the labs repository:
- **Module 2's `rag` package** (`module-02-rag-vector-databases/rag/`):
  - 79 chunks in `corpus.json`.
  - 19 labelled questions in `questions.json`: 18 answerable, 1 unanswerable.
  - A `retrieve` function on Chroma with `nomic-embed-text`.
  - Evaluation: recall@k, hit@k, and faithfulness judged by an LLM.
- **Module 2's fixed pipeline:** retrieve the top 4, then answer with the numbered-sources prompt. Its baseline is recall@5 = 0.75, hit@5 = 14/18, and faithfulness 7/17 with `llama3.2`.
- **Module 3's bootstrap module:** makes Module 2's `rag` importable without copying it. Module 3 also pinned `langchain==1.5.2`, `langchain-chroma==1.2.0`, and `langchain-ollama==1.2.0`.
- **Module 1's tool-calling lesson:** taught one tool loop with LiteLLM in Python (`range(3)`) and with the AI SDK in TypeScript (`stopWhen`). It also showed that small models call tools poorly.

LangChain 1.x agent APIs, checked against current documentation on 2026-12-04:
- **`create_agent(model, tools, system_prompt=..., middleware=[...], checkpointer=...)`:** runs on LangGraph.
- **Step limit:** without another limit, `create_agent` runs until its recursion limit of 9,999 steps. A lower limit is passed as `recursion_limit` in the invoke config, or model calls are capped with `ModelCallLimitMiddleware`.
- **`HumanInTheLoopMiddleware(interrupt_on={tool: ...})`:** pauses before the named tools for an approve, edit, or reject decision, and requires a checkpointer (`InMemorySaver` for local use).

The site needs no new components (see proposal.md, Capabilities).

## Goals / Non-Goals

**Goals:**
- Every comparison changes one thing at a time. These stay fixed:
  - the corpus, the questions, and the embedding model;
  - the chat model chosen at the spike;
  - Module 2's evaluation code.
- An agent's result is reported with its cost: the number of model calls, the tool calls, and the wall time per question, next to its quality.
- Learners leave with a trajectory evaluation they can reuse on their own agents.

**Non-Goals:**
- Ranking agent frameworks.
- Speed benchmarks beyond the per-question cost shown next to quality.
- An agent that is reliable enough to ship. The module teaches how to measure and constrain one, not how to make a small local model good at tool use.

## Decisions

### Start from Module 1's loop, not from a framework
Lesson 1 extends Module 1's LiteLLM loop into a small agent: a message list as state, a tool registry, a step cap, and a stop condition. Lesson 3 then shows the same agent in LangGraph. Learners can then map each framework concept onto code they have already read, as Module 3 did for RAG.

*Alternative considered:* start with `create_agent`. Rejected, because the loop, the state, and the stop condition would stay hidden, and those are what lessons 4 and 5 measure and constrain.

### Retrieval as a tool, measured against the fixed pipeline
The search tool wraps Module 2's `retrieve`. It takes a query string and returns the top 4 chunks as numbered sources with their chunk ids. The agent answers with the same citation rules and `NOT_IN_SOURCES` token as Module 2. Lesson 2 compares the agent with the fixed pipeline on the 19 questions on these metrics:
- **Retrieval:** recall@5 and hit@5 over the union of chunks the agent retrieved. A question with no search counts as retrieving nothing.
- **Search behavior:** how many questions it searched on, and the average number of searches per question.
- **Answers:** faithfulness with Module 2's judge, and refusal on the unanswerable question.
- **Cost:** model calls and wall time per question.

*Alternative considered:* scoring only the final answers. Rejected, because a skipped or bad search is the most likely way the agent is worse, and only the retrieval metrics show it.

### A labelled agent task set for trajectory evaluation
Lesson 4 adds `agent_tasks.json` in the Module 4 labs folder. Each task records:
- the user request;
- the expected tool calls (name, plus the lesson or heading the search must reach);
- a step budget;
- the expected answer source, or "no tool needed", or "refuse".

The task set mixes four kinds of task:
- requests that need no tool;
- requests that need one search;
- requests that need two searches, comparing two lessons;
- one unanswerable request.

Expected sources are given at section level, not as chunk ids, so different queries that reach the right section still count.

The scorer reports, per task and in total:
- tool-selection accuracy;
- argument validity;
- steps used against the budget;
- whether the right section was reached;
- final-answer success.

It reuses Module 2's judge for faithfulness instead of adding a second judge.

*Alternative considered:* reusing only the 19 Module 2 questions. Rejected, because none of them needs zero or two tool calls, so the trajectory metrics would have nothing to tell apart.

### LangGraph two ways
Lesson 3 builds the same search agent twice:
- with `create_agent`, which is the shortest version;
- as an explicit LangGraph `StateGraph` with a model node, a tool node, and a conditional edge. That makes the loop from lesson 1 visible as a graph.

Both versions use the same tool function, system prompt, and model as the hand-written loop. Lesson 3 comes before lesson 4, so it scores them with lesson 2's metrics on the 19 questions. Lesson 4 then adds the trajectory metrics for all three versions.

### Guardrails are demonstrated, not described
Lesson 5's exercise runs three guardrails and shows each one working:
1. **Step limit:** a model-call cap stops a looping agent, and the run reports the stop.
2. **Human approval:** a stub tool with a side effect, such as `send_feedback`, pauses for approval through `HumanInTheLoopMiddleware` and a checkpointer, then runs on approve and is skipped on reject.
3. **Injection through a tool result:** a poisoned chunk is added to a copy of the corpus with an instruction to call the side-effect tool. The exercise records whether the agent tries to call it, and shows that the approval guardrail catches the attempt. The labelled corpus itself is never modified.

### Chat model chosen at the spike
Multi-step tool use is where `llama3.2` (3B) is most likely to fail.

The spike (task 1.1) runs lesson 2's agent on the 19 questions with `llama3.2` and with one or two larger local models that support tools, such as `qwen3` or `llama3.1:8b`. It records three things for each model:
- how often it calls the tool on the answerable questions;
- whether it produces valid tool arguments;
- its run time.

The module uses one chat model throughout, temperature 0, and the judge stays the same model for comparability with Module 2. If that model is not `llama3.2`, lesson 2's table reruns the fixed pipeline with it, so the two rows stay comparable. Lesson 1 says why the model changed.

*Alternative considered:* keep `llama3.2` whatever happens. Rejected, because a module whose agents never call tools teaches nothing about agents. The weak small model still appears in the spike results and in lesson 4's failure modes.

### Pinned versions
`langgraph` is pinned to an exact version at the spike, together with the Module 3 LangChain pins it must work with. The labs README lists them all.

## Risks / Trade-offs

- [The local model calls tools unreliably, or not at all] → the spike picks the model on measured tool-call behavior. Lessons report failures as results, not errors, and lesson 4 uses them as examples.
- [Agent runs are slow on a laptop: several model calls per question, times the number of variants] → every exercise has `SKIP_ANSWERS`-style switches and prints its expected run time. The task set stays small (around 12 tasks).
- [Results vary between runs, even at temperature 0] → lessons give the run date and model, and present agent numbers as one run. Trajectory checks at section level are less brittle than exact chunk ids.
- [Injection demos can read as attack recipes] → the poisoned chunk only asks for a harmless stub tool, runs against a copy of the corpus, and the lesson centers the defense (approval, least privilege, treating tool results as data).
- [LangChain agent APIs change quickly] → exact pins, and lesson code kept to `create_agent`, `StateGraph`, and the two middlewares used.

## Migration Plan

None. This adds content and labs. To roll back, revert the site PR; the labs folder can stay.

## Spike checklist (task 1.1)

Run on 2026-12-04 against local Ollama, with `nomic-embed-text` for embeddings and `llama3.2` as the unchanged Module 2 faithfulness judge.

- **Pinned versions:** `langchain==1.5.2`, `langchain-chroma==1.2.0`, `langchain-ollama==1.2.0`, and `langgraph==1.2.25`. The spike imported `create_agent`, `StateGraph`, `HumanInTheLoopMiddleware`, and `ModelCallLimitMiddleware` successfully. Module 2's `rag` package imported through `module-04-ai-agents/bootstrap.py` under `uv run`.
- **Model selection (19 questions):**
  - `llama3.2` attempted to call the tool for 2/18 answerable questions, but searched successfully for 0/18. It attempted three malformed tool calls across all 19 questions, so its valid-argument rate was 0/3. The run took 19.6 seconds.
  - `llama3.1:8b` called the tool and searched successfully for 18/18 answerable questions; it also searched for the unanswerable question. Its valid-argument rate was 19/19. The run took 62.1 seconds.
  - **Chosen chat model:** `llama3.1:8b`. Unlike `llama3.2`, it reliably exercised the agent loop and produced valid search arguments.
- **Agent versus fixed pipeline with `llama3.1:8b`:**
  - Agent: recall@5 0.72, hit@5 13/18, 19/19 questions searched, 1.00 searches/question, faithfulness 5/9 judged answers, refusal 0/1, 2.00 model calls/question, 3.27 seconds/question.
  - Fixed pipeline: recall@5 0.72, hit@5 13/18, 19/19 questions searched, 1.00 search/question, faithfulness 3/17 judged answers, refusal 1/1, 1.00 model call/question, 2.30 seconds/question.
  - Both time measurements cover retrieval plus answer generation and exclude the separate faithfulness-judge call.
  - The agent produced eight uncited answers and refused two answerable questions. Those failures are retained as measured results for the evaluation lesson rather than hidden.
- **Trajectory task set:** added and first run in task 3.4, after the three agent implementations exist.

The complete per-question output is in the labs repository at `module-04-ai-agents/spike-results.json`.
