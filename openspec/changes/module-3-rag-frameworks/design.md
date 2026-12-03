# Design

## Context

Module 2 left a measured baseline in the labs repository, under `module-02-rag-vector-databases/rag/`:
- **Corpus:** `corpus.json` holds 79 chunks from the Module 0 and 1 lessons, each with a stable id, lesson, and heading.
- **Questions:** `questions.json` holds 19 labelled questions, 18 answerable and 1 unanswerable.
- **Evaluation:** `evaluation.py` computes recall@k and hit@k, plus faithfulness with an LLM judge.
- **Baseline with `nomic-embed-text`, top 5:** recall@5 = 0.75 and hit@5 = 14/18 on Chroma, pgvector, and Weaviate alike.
- **Faithfulness:** 7/17 judged faithful, with `llama3.2` judging its own answers.

The labs run Python with uv, and TypeScript with Node ≥ 22.18, which runs `.ts` files directly. The site needs no new components (see proposal.md, Capabilities).

Framework APIs were checked against current documentation on 2026-12-03:
- **LangChain (Python):**
  - `langchain_ollama.OllamaEmbeddings` and `langchain_chroma.Chroma`.
  - `add_documents` and `similarity_search_with_score`, which return a provider-specific **distance**, not a similarity.
  - `create_agent` also exists, but it is out of scope.
- **LlamaIndex:**
  - `OllamaEmbedding`, `Ollama`, and global `Settings`.
  - `ChromaVectorStore` with `StorageContext`, and `VectorStoreIndex(nodes, ...)`.
- **LangChain.js:**
  - `@langchain/ollama` `OllamaEmbeddings`, and `PGVectorStore` from `@langchain/community`.
  - `addDocuments(docs, { ids })` and `similaritySearchWithScore`.

## Goals / Non-Goals

**Goals:**
- Every Module 3 number is directly comparable with Module 2's: the same chunks, questions, embedding model, chat model, k, and evaluation code.
- Each lesson isolates one variable: first the framework alone, then the framework's defaults.
- The TypeScript bridge reproduces the Python retrieval numbers, so fullstack readers can trust the port.

**Non-Goals:**
- Teaching each framework's full API surface. Lessons cover the RAG path only.
- Speed or throughput benchmarks of the frameworks.
- A faithfulness judge that is reliable enough to rank the frameworks (see Risks).

## Decisions

### Same chunks first, framework defaults second
Lessons 2 and 3 load Module 2's 79 chunks as LangChain `Document`s and LlamaIndex `TextNode`s, keeping each chunk's id, lesson, and heading as metadata. Only the framework changes, so any difference from the baseline is the framework's doing. With the same embeddings, retrieval should match the baseline; showing that it does is part of the lesson.

Lesson 4 then feeds the raw section text through each framework's default splitter and default prompt. New chunks have new ids, so the labelled chunk ids no longer apply. Retrieval is therefore scored at **section level**: a hit means a retrieved chunk comes from the same lesson and heading as an expected chunk. Module 2's chunking exercise already scores this way, and lesson 4 reports the baseline at section level too, so the comparison stays fair.

*Alternative considered:* comparing defaults from the start. Rejected, because it mixes two variables (framework plumbing and chunking choices) and hides which one moved the numbers.

### Reuse Module 2's evaluation code, never copy it
The evaluation is the yardstick, so both modules must score with identical code. Module 3 scripts import the `rag` package from `module-02-rag-vector-databases` through one small bootstrap module in `module-03-rag-frameworks`, which puts that directory on the import path. Task 1.1 confirms this works with `uv run` from the labs root.

*Alternatives considered:*
- **Copying the code:** rejected, because the copy drifts and the comparison silently breaks.
- **Moving it into a shared top-level package:** rejected, because it moves Module 2 code that published lessons link to.

### Same prompt text where the framework allows it
The LangChain exercise builds Module 2's numbered-sources prompt (sources, then the question, then the instructions and the `NOT_IN_SOURCES` token) as a `ChatPromptTemplate`, so citation results stay comparable.

The LlamaIndex exercise first uses its built-in citation query engine with the default prompt, then the Module 2 prompt, and reports both. That comparison is lesson 3's point. If the pinned LlamaIndex version no longer ships a citation query engine, the exercise uses a custom prompt template, and the lesson says so.

### Report scores with their meaning
Frameworks return raw store scores whose meaning depends on the store. Exercises configure Chroma and pgvector for cosine, print each framework's raw score together with what it means, and convert it to cosine similarity when they compare with Module 2. Lesson 2 teaches this explicitly.

### Fixed model settings
- `nomic-embed-text` for embeddings, and `llama3.2` at temperature 0 for answers and for judging.
- Top 5 for recall, and top 4 chunks in the answer prompt, as in Module 2.
- Learners can switch to their own key through each framework's provider package. The lessons' numbers are the Ollama ones.

### TypeScript bridge on LangChain.js and pgvector
- **Runtime:** Node runs `.ts` directly, as in the Module 0 and 1 exercises.
- **Data:** it reads Module 2's `corpus.json` and `questions.json`, embeds with `@langchain/ollama`, stores in `PGVectorStore` on Module 2's Docker Compose pgvector, and scores recall@5 and hit@5 with a small TypeScript function.
- **No judge:** the bridge has no faithfulness judge. Its job is to show that the port retrieves the same chunks.
- **Ids:** if `PGVectorStore` requires UUID ids, chunk ids stay in metadata and the store gets a deterministic UUID derived from each chunk id. Task 1.1 checks this.
- **Why pgvector:** a Postgres extension is the store a fullstack team most likely already runs, and Module 2's Compose file already provides it.

### Pinned versions
All new Python and Node packages are pinned to exact versions at the spike (task 1.1). The labs README lists them, because framework APIs change fast and the lessons must keep matching the code.

## Risks / Trade-offs

- [Framework APIs change between versions] → pin exact versions, record them in the README and in each lesson's exercise paragraph, and keep each lesson's code to the RAG path.
- [The faithfulness judge is noisy (Module 2: `llama3.2` judging itself)] → report faithfulness, but compare the frameworks mainly on retrieval, which is deterministic given the embeddings. Lessons state that the judge is noisy, and that learners with a key can use a stronger judge.
- [Ollama answers can vary between runs, even at temperature 0] → lessons state the run date and model, and present answer-level results as one run, not a property of the framework.
- [Section-level scoring is coarser than chunk-level] → lesson 4 explains the difference and reports the baseline at section level too.
- [The TypeScript and Python numbers diverge] → the most likely cause is different text reaching the embedder (whitespace, metadata) or HNSW's approximate search. The exercise prints the first mismatching question, and the lesson explains how to debug it.

## Migration Plan

None. This adds content and labs. To roll back, revert the site PR; the labs folder can stay.

## Spike checklist (task 1.1)

Record the results here before writing lessons:
- the pinned versions;
- whether the bootstrap import works with `uv run`;
- the LangChain and LlamaIndex recall@5 and hit@5 on the 79 chunks;
- each framework's default splitter settings, and its default-chunk results at section level;
- whether LlamaIndex's citation query engine exists, and its default prompt;
- the `PGVectorStore` id type;
- the TypeScript recall@5 and hit@5.
