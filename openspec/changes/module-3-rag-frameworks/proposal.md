# Proposal

## Why

LangChain and LlamaIndex are the remaining named gaps from the author's skills analysis, and they are the tools job posts name most often for RAG work. Module 2 built a retrieval pipeline by hand and measured it. Module 3 rebuilds that same pipeline with each framework, on the same corpus, the same labelled questions, and the same evaluation. Learners then see exactly what a framework replaces, what it hides, and whether its defaults are better or worse than code they already understand.

## What Changes

- Publish **Module 3: RAG Frameworks**, five lessons in English and Spanish:
  1. What a framework replaces, and what it hides: the Module 2 pipeline mapped onto framework abstractions, and the costs that come with them (dependency churn, hidden prompts, harder debugging).
  2. RAG with LangChain: documents, embeddings, vector stores, retrievers, and a two-step retrieve-then-answer chain with citations.
  3. RAG with LlamaIndex: nodes, indexes, retrievers, and query engines, including its built-in citation support.
  4. Framework defaults versus your own choices: each framework's default splitter and prompt, measured against the Module 2 baseline.
  5. A TypeScript bridge: the same pipeline with LangChain.js, for fullstack readers. Its retrieval numbers should match the Python ones.
- In the labs repository (`carrizoja/becoming-an-ai-engineer-labs`):
  - Add `module-03-rag-frameworks`. Lessons 1-4 are Python exercises. Lesson 5 is the course's only TypeScript exercise after Module 1, and it needs Docker for pgvector.
  - Every exercise scores its results with Module 2's evaluation code (recall@5, hit@5, and faithfulness with an LLM judge), so the numbers are directly comparable with Module 2's.
  - Add LangChain, LlamaIndex, and LangChain.js rows to the README coverage matrix.
- The course home lists Module 3 after Modules 0-2.

Out of scope: agents and retrieval as a tool (`create_agent`, LangGraph), which belong in a later agents module; LlamaIndex.TS; framework-specific hosted platforms (LangSmith, LlamaCloud); a new site playground.

## Capabilities

### New Capabilities

None. Module 3 is course content and labs. The site features it uses (exercise languages and services, translations, the published curriculum) already exist.

### Modified Capabilities
- `course-catalog`: "Published curriculum" adds Module 3 (RAG Frameworks).

## Impact

- **Site**: new MDX content (5 lessons × 2 languages, plus module pages). The published-curriculum and course-home e2e checks are updated for four modules, and so is the last-lesson navigation check. No new components.
- **Labs repository**:
  - New Python dependencies, pinned: `langchain`, `langchain-ollama`, `langchain-chroma`, `llama-index-core`, `llama-index-embeddings-ollama`, `llama-index-llms-ollama`, `llama-index-vector-stores-chroma`.
  - New Node dependencies: `@langchain/core`, `@langchain/ollama`, `@langchain/community`, `pg`.
  - Module 2's `rag` package must be importable from Module 3 instead of being copied.
- **Learners**: Docker is needed only for the TypeScript lesson. The framework lessons run with Ollama alone (`nomic-embed-text` and `llama3.2`), or with the learner's own key through each framework's provider package.
