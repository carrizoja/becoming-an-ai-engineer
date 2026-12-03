# Design

## Context

- The site is static on GitHub Pages; the LLM playground calls providers directly from the browser with the learner's own key or local Ollama (see `openspec/specs/llm-playground`). Provider factory, key store, error classification, and CSP live in `src/lib/playground/`.
- Exercise frontmatter is validated by `exerciseSchema` in `src/lib/catalog.ts` (`repository`, `accessPaths`); the exercise section renders it.
- Two unpublished placeholders, the `rag-systems` module and the `rag-architecture` draft lesson, are what the e2e tests use to prove that unpublished content is hidden (`tests/e2e/course-home.spec.ts`, `tests/e2e/lesson-page.spec.ts`).
- Spanish lessons record the English file's `sourceHash`; any edit to an English lesson makes its translation "outdated" until the hash is re-recorded.
- Labs live in `carrizoja/becoming-an-ai-engineer-labs`: Python exercises use LiteLLM against Ollama by default and are managed with uv.

## Goals / Non-Goals

**Goals:**
- One corpus, one question set, and one evaluation shared by the playground and every lab, so differences between vector databases are differences in the stores, not in the data.
- The hand-built pipeline depends on a `VectorStore` port; each database is an adapter that can be swapped without touching the pipeline.
- Every lab runs for free: Ollama for models, embedded or Docker-hosted stores, and Pinecone's free tier as the only hosted service.

**Non-Goals:**
- A production-grade vector index in the browser (the playground corpus is small enough for exact search).
- Persisting the playground index between visits.
- Reranking, hybrid (keyword plus vector) search, and query rewriting beyond a mention in lesson 6 as next steps.

## Decisions

### The course's own lessons are the corpus
The corpus is the English text of the published Module 0 and Module 1 lessons, exported at build time to a JSON file of chunks (`id`, `source` lesson slug and heading, `text`). The same file is committed to the labs repository, and a hand-labelled question set (`question`, expected chunk ids) ships next to it for the evaluation lesson.
- Why: the content already exists, is the author's own (no licensing question), and makes the demo "ask the course", which is learning in public.
- Alternative: a public dataset (e.g., a Wikipedia slice). Rejected: licensing and size to manage, and less meaningful to show.
- The Spanish playground searches the same English corpus and says so; answers follow the question's language.

### Chunking happens at build time; embedding happens in the browser
Chunks are deterministic (split by heading, then by size with overlap) and computed when the site builds. Embeddings depend on the learner's provider, so the playground embeds the chunks on demand, keeps the vectors in memory, and does exact cosine search over them.
- Why: query and corpus must use the same embedding model, which is only known in the browser. About a hundred chunks fit comfortably in memory; exact search is instant at that size and easier to explain than an approximate index.
- Alternative: precomputed embeddings shipped with the site. Rejected: ties the playground to one provider's model.
- Alternative: a WASM vector index (e.g., HNSW). Rejected: unneeded at this size and hides the idea the lesson teaches.

### Embeddings through the AI SDK, same provider for both steps
The RAG playground reuses the provider factory and adds embedding models: Ollama `nomic-embed-text` (OpenAI-compatible `/v1/embeddings`), OpenAI `text-embedding-3-small`, and Gemini `text-embedding-004`. Anthropic is excluded because it has no embeddings API. The chat model for the answer is the provider's default playground model.
- CSP needs no change: the embedding endpoints are on hosts already in `connect-src`. This must be confirmed in the spike task.

### Citations by numbered context
Retrieved chunks are passed to the model numbered `[1]..[k]` in the user message, followed by the instruction: answer in one to three sentences using only the sources, end each sentence with the number of the source it comes from, and reply with only the token `NOT_IN_SOURCES` when no source answers the question. The UI parses `[n]` markers to highlight cited chunks and replaces the token with a localized message.
- Why: in the spike (below), instructions placed after the sources and a short refusal token gave the most reliable format with `llama3.2`; a system prompt with a refusal sentence caused over-refusal and mixed answers.
- Alternative: structured output with a `citations` array. Rejected for the playground: small local models follow structured output less reliably than inline markers; lesson 5 still shows the structured variant in the lab.

### Exercise metadata gains `languages` and `services`
`exerciseSchema` adds `languages` (`python`, `typescript`; default both) and `services` (e.g., `docker`; default none). The default keeps the ten existing lessons unchanged, so their Spanish `sourceHash` values stay valid.

### Labs: a `VectorStore` protocol with four adapters
In `module-02-rag-vector-databases`, a Python `typing.Protocol` defines `upsert(chunks)` and `query(vector, k)`; adapters wrap Chroma (embedded, no Docker), pgvector (Docker, `pgvector/pgvector` image), Weaviate (Docker, bring-your-own vectors), and Pinecone (serverless free tier, own key). A single `docker-compose.yml` starts pgvector and Weaviate. Embeddings come from LiteLLM with Ollama `nomic-embed-text`.

### Evaluation: recall@k plus an LLM judge
Retrieval is scored with recall@k against the labelled question set, per store. Answers are scored for faithfulness by an LLM judge (Ollama `llama3.2` by default, or the learner's key) that checks each claim against the cited chunks.
- Trade-off: a small local judge is noisy; the lesson shows how to spot-check its verdicts and recommends a stronger judge model when a key is available.

### Placeholders replaced, hidden-content tests moved to fixtures
The `rag-systems` module and `rag-architecture` draft are deleted. The "unpublished module is hidden" and "draft lesson is not built" checks move to a fixture-based isolated build, as was done for the lesson-without-exercise scenario in the previous change.

### Spike results (task 1.1, 2026-12-03, localhost)

Run with the AI SDK in Node against the real corpus (79 chunks from the ten published Module 0 and 1 lessons, at most 800 characters each) and `src/data/rag-questions.json`.

| Check | Result |
|---|---|
| Ollama `nomic-embed-text` through `@ai-sdk/openai-compatible` (`/v1/embeddings`) | Works: 768 dimensions, all 79 chunks embedded in about 1.2 s |
| OpenAI `text-embedding-3-small` request | `https://api.openai.com/v1/embeddings`, key in the `Authorization` header (captured with a stub `fetch`; no key used) |
| Gemini `text-embedding-004` request | `https://generativelanguage.googleapis.com/v1beta/models/text-embedding-004:batchEmbedContents`, key in `x-goog-api-key` (stub `fetch`) |
| CSP | Both hosted hosts and `localhost:11434` are already in `connect-src`; no change needed |
| Retrieval baseline, exact cosine | An expected chunk is in the top 3 for 13 of 18 answerable questions, top 5 for 14 of 18 |
| Citation format, `llama3.2`, temperature 0, top 4 chunks | Refusal sentence in the system prompt: 1 of 5 clean (over-refusal, mixed answer and refusal). Instructions after the sources with a `NOT_IN_SOURCES` token: 9 of 9 clean, including the unanswerable question |

Format compliance is not faithfulness: one well-cited answer said to use temperature 1 for extraction while its source says 0. Lesson 6 uses this as its worked example.

Pending: the same embedding calls from the deployed GitHub Pages origin, checked in task 6.2.

## Risks / Trade-offs

- [Embedding about a hundred chunks through Ollama on a slow laptop takes noticeable time] → show indexing progress; keep the corpus small (Modules 0 and 1 only).
- [Hosted embedding calls cost the learner a little money] → state the approximate number of embedding calls before indexing; OpenAI and Gemini embedding prices for this size are fractions of a cent.
- [Small local models ignore citation instructions or cite the wrong source] → the spike-tested prompt keeps format reliable; the UI shows "no citations found" instead of hiding a miss, and lesson 6 teaches checking faithfulness.
- [Docker is a new prerequisite] → Chroma lessons run without Docker; Docker setup is explained once in the vector databases lesson.
- [Vector database client APIs change often] → pin versions in `pyproject.toml`; each adapter is a small file with its own test against the running service.
- [English-focused embeddings with Spanish questions] → note it in the Spanish playground; multilingual embedding models are mentioned as an option.

## Migration Plan

Ship on a feature branch and merge to `main`, which deploys to GitHub Pages. Labs are pushed to the labs repository before the site links to them. Rollback is a revert of the merge commit; the labs folder can stay, as nothing links to it after a revert.

## Open Questions

- Exact chunk size and overlap for the playground corpus; settled in the chunking lesson's experiments, without changing the specs.
