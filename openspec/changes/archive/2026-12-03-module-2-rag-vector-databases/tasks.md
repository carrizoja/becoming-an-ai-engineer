# Tasks

## 1. Spike and shared corpus

- [x] 1.1 Spike: from the deployed origin and from localhost, call embeddings for Ollama `nomic-embed-text`, OpenAI, and Gemini through the AI SDK, and run the citation prompt against `llama3.2` with 5 corpus questions; record results (CSP hosts, dimensions, citation compliance) in `design.md`
- [x] 1.2 Export the published Module 0 and Module 1 English lessons to a chunk file (`id`, `source`, `text`) at build time, split by heading then by size with overlap; verify with a unit test that chunk ids are stable across two builds, no chunk exceeds the size limit, and unpublished lessons are excluded
- [x] 1.3 Write the labelled question set (at least 15 questions with expected chunk ids); verify with a unit test that every expected id exists in the chunk file

## 2. Catalog changes

- [x] 2.1 Add `languages` (default `python` and `typescript`) and `services` (default none) to the exercise schema and render them in the exercise section in both languages; verify with tests that an existing lesson still shows both languages, a fixture exercise with `services: [docker]` shows "Docker required", and no Spanish lesson turns outdated
- [x] 2.2 Move the "unpublished module is hidden" and "draft lesson is not built" checks to an isolated fixture build, then delete the `rag-systems` module and `rag-architecture` draft; verify `npm test` and `npm run test:e2e` pass
- [x] 2.3 Replace the launch check with a published-curriculum check (exactly Module 0, 1, and 2 in order, each with Spanish lessons and no pending or outdated notice); verify it fails before Module 2 is published

## 3. RAG playground

- [x] 3.1 Add embedding models to the provider layer (Ollama, OpenAI, Gemini; no Anthropic) and an exact cosine search over in-memory vectors; verify with unit tests on a mock embedding model that results come back in score order and respect `k`
- [x] 3.2 Build the RAG playground island: corpus panel with sources and chunk count, indexing progress, `k` selector, ranked chunks with score, source, and text, and the cited answer with highlighted chunks; verify each `rag-playground` scenario with component tests using mock models
- [x] 3.3 Handle failures: reuse error categories and Ollama setup guidance, name a missing embedding model with its pull command, discard the index on provider change; verify with component tests
- [x] 3.4 Extend the key-privacy e2e checks to the RAG playground (key only sent to the provider, absent from page HTML and console); verify `npm run test:e2e`
- [x] 3.5 Add UI strings for the RAG playground in English and Spanish, including the note that the corpus is in English; verify the dictionary completeness test passes
- [x] 3.6 Document embedding the RAG playground in `CONTRIBUTING.md`; verify the authoring test covers the new snippet

## 4. Labs: Module 2 exercises (labs repository)

- [x] 4.1 Add the corpus, question set, `VectorStore` protocol, shared embedding helper (LiteLLM, Ollama `nomic-embed-text`), and the Chroma adapter with the by-hand pipeline; verify the exercise runs end to end against Ollama and exits 0
- [x] 4.2 Add `docker-compose.yml` with pgvector and Weaviate, plus their adapters; verify each adapter's test passes against the running services and the same questions return results
- [x] 4.3 Add the Pinecone adapter (free tier, own key, skipped with a clear message when no key is set); verify the skip path exits 0 without a key
- [x] 4.4 Add the citations exercise (numbered context and the structured-output variant) and the evaluation exercise (recall@k per store, LLM-judge faithfulness); verify both run against Ollama and print a per-store recall table
- [x] 4.5 Update the labs README: Python-first note from Module 2, Docker setup, and a coverage matrix linking each named tool to its exercise; verify every link resolves to an existing folder

## 5. Module 2 lessons

- [x] 5.1 Write the Module 2 module page and lessons 1-2 (Why RAG; Chunking strategies) in English with exercises declared; verify `npm run build` and the content-collection tests pass
- [x] 5.2 Write lessons 3-4 (Retrieval pipeline by hand, with the RAG playground; Vector databases compared, with `services: [docker]`) in English; verify build and that the playground renders on lesson 3
- [x] 5.3 Write lessons 5-6 (Grounded answers with citations; Evaluating RAG) in English; verify build and every exercise link resolves in the labs repository
- [x] 5.4 Translate the module page and six lessons to Spanish with `sourceHash` recorded; verify the translation workflow test and the published-curriculum check pass

## 6. Integration

- [x] 6.1 Run the full Vitest and Playwright suites against the production build with the GitHub Pages base path; verify all pass
- [x] 6.2 After merge and deploy, run the RAG playground on the live site against local Ollama and confirm indexed chunks, retrieved chunks, and a cited answer appear

## Workflow follow-up

- Archive the change with `/opsx:archive` after 6.2.
- Module 3 (LangChain, LlamaIndex, TypeScript bridge lesson) as a new change.
