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
  - `@langchain/ollama` `OllamaEmbeddings`, and `PGVectorStore` from the dedicated `@langchain/pgvector` package.
  - `addDocuments(docs, { ids })` and `similaritySearchWithScore`.

The proposal originally named `@langchain/community`. During the spike, its current release failed dependency resolution because an optional Stagehand peer requires Zod 3 while this repository uses Zod 4. Current LangChain.js documentation has moved `PGVectorStore` to `@langchain/pgvector`, which installs without that unrelated browser dependency tree, so Module 3 uses the dedicated package instead of forcing incompatible peers.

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

Measured on 2026-12-03 against local Ollama 0.17.7 with `nomic-embed-text:latest` and `llama3.2:latest`. The reproducible scripts and complete machine-readable output are in the labs repository under `module-03-rag-frameworks/`.

### Pinned versions

- Python: `langchain==1.5.2`, `langchain-chroma==1.2.0`, `langchain-ollama==1.2.0`, `langchain-text-splitters==1.2.0`, `llama-index-core==0.14.26`, `llama-index-embeddings-ollama==0.11.0`, `llama-index-llms-ollama==0.12.0`, and `llama-index-vector-stores-chroma==0.7.0`.
- TypeScript: `@langchain/core@1.5.2`, `@langchain/ollama@1.3.1`, `@langchain/pgvector@0.1.0`, and `pg@8.23.1`.
- `uv run module-03-rag-frameworks/spike_python.py` imports Module 2's `rag` package through `bootstrap.py` and exits 0; the evaluation package and labelled data are not copied.

### Retrieval results on Module 2's 79 chunks

| implementation | recall@5 | hit@5 | raw score |
| --- | ---: | ---: | --- |
| Module 2 baseline | 0.75 | 14/18 | cosine similarity |
| LangChain + Chroma | 0.75 | 14/18 | Chroma cosine distance; lower is closer |
| LlamaIndex + Chroma | 0.75 | 14/18 | exp(-cosine distance); higher is closer, but not a cosine similarity |
| LangChain.js + pgvector | 0.75 | 14/18 | pgvector cosine distance; lower is closer |

The frameworks reproduce the baseline exactly when they embed the same text. Metadata is excluded from LlamaIndex's embedding content; otherwise that comparison would silently change the input.

### Framework defaults

The section-level baseline on the existing 79 chunks is 15/18.

- LangChain `RecursiveCharacterTextSplitter`: 4,000-character chunks, 200-character overlap, separators `"\n\n"`, `"\n"`, `" "`, and `""`. It produced 68 chunks and scored 15/18 at section level.
- LlamaIndex `SentenceSplitter`: 1,024-token chunks, 200-token overlap, space separator, three-newline paragraph separator, and secondary regex `[^,.;。？！]+[,.;。？！]?|[,.;。？！]`. It produced 68 chunks and scored 15/18 at section level.

The equal score does not make the defaults equivalent: one limit is characters and the other is tokens. The current corpus sections are short enough that both produce one chunk per section.

Default prompts are shown, not scored (decided 2026-12-04, task 3.4):
- `langchain==1.5.2` ships no RAG prompt; the lesson says you write the `ChatPromptTemplate` yourself.
- LlamaIndex's `as_query_engine()` selects a chat template for `llama3.2`. Its system rules say "Never directly reference the given context", and it asks for no `[n]` citations and has no refusal token, so Module 2's citation checker cannot verify its answers. Exercise `04-framework-defaults` prints the template and one unjudged sample answer.

### LlamaIndex citations

`CitationQueryEngine` still exists. Its citation chunks default to 512 tokens with 20 tokens of overlap. Its default QA prompt is:

```text
Please provide an answer based solely on the provided sources. When referencing information from a source, cite the appropriate source(s) using their corresponding numbers. Every answer should include at least one source citation. Only cite a source when you are explicitly referencing it. If none of the sources are helpful, you should indicate that. For example:
Source 1:
The sky is red in the evening and blue in the morning.
Source 2:
Water is wet when the sky is red.
Query: When is water wet?
Answer: Water will be wet when the sky is red [2], which occurs in the evening [1].
Now it's your turn. Below are several numbered sources of information:
------
{context_str}
------
Query: {query_str}
Answer:
```

The installed version also uses a refine prompt for subsequent source batches; its exact template is captured in `spike-results.json`.

### LangChain.js pgvector bridge

`PGVectorStore` creates its id column as PostgreSQL `uuid`. Module 2 chunk ids are therefore converted to deterministic UUIDv5-shaped SHA-256 digests for storage, while the original chunk id remains in metadata for evaluation and citations. The TypeScript run scored recall@5 = 0.75 and hit@5 = 14/18, matching both Python frameworks and Module 2.
