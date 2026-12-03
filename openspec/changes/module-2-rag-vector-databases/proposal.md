# Proposal

## Why

The course closes the gaps from the author's LinkedIn skills analysis, and two of the named gaps, RAG and vector databases (Pinecone, Chroma, Weaviate), are not covered yet. Module 2 teaches them as hands-on engineering rather than a tour of tools: one retrieval pipeline built by hand, run against several vector databases on the same corpus and measured with the same evaluation.

## What Changes

- Publish **Module 2: RAG & Vector Databases**, six lessons in English and Spanish:
  1. Why RAG, and when not to use it
  2. Chunking strategies
  3. A retrieval pipeline by hand (a `VectorStore` port with a Chroma adapter)
  4. Vector databases compared: pgvector, Weaviate, and Pinecone adapters behind the same port
  5. Grounded answers with citations
  6. Evaluating RAG: recall@k and faithfulness
- Add an in-browser **RAG playground** that indexes a small corpus, retrieves the closest chunks for a question, shows them with their scores and sources, and generates an answer that cites them.
- Exercise sections show the exercise's programming languages and any local services it needs, because Module 2 exercises are Python-only and some need Docker.
- In the labs repository (`carrizoja/becoming-an-ai-engineer-labs`): add `module-02-rag-vector-databases` with Python-only exercises, a Docker Compose file for pgvector and Weaviate, and a README coverage matrix linking each named tool to the exercise that runs it. From Module 2 on, exercises are Python-first; Modules 0 and 1 keep both languages.
- The course home lists Module 2 after Module 0 and Module 1. The unpublished placeholders `rag-systems` (module) and `rag-architecture` (draft lesson) are replaced by the new module.

Out of scope: LangChain, LlamaIndex, and a TypeScript RAG bridge lesson (planned as Module 3, a separate change); Qdrant, FAISS, and other stores not named in the skills analysis; fine-tuning and MLOps.

## Capabilities

### New Capabilities
- `rag-playground`: in-browser retrieval-augmented generation demo that makes each stage visible (indexing, retrieved chunks with scores and sources, cited answer), using the learner's local Ollama or own key under the same key-privacy rules as the LLM playground.

### Modified Capabilities
- `course-catalog`: "Launch curriculum" becomes the published curriculum including Module 2; "Lessons link to runnable exercises" also states the exercise's languages and required local services.

## Impact

- **Site**: new MDX content (6 lessons × 2 languages, module pages), a new React island for the RAG playground, exercise frontmatter gains `languages` and `services`, the exercise section renders them, and the launch e2e test is updated for three modules.
- **Playground libraries**: reuse the provider factory, key store, error classification, and CSP from `src/lib/playground/`; add embedding support (Ollama `nomic-embed-text`, OpenAI, Gemini). Anthropic has no embeddings API, so the RAG playground does not offer it.
- **Labs repository**: new Python dependencies (`chromadb`, `psycopg` with `pgvector`, `weaviate-client`, `pinecone`), a `docker-compose.yml`, and an updated README. Pinecone exercises need the learner's free-tier API key.
- **Learners**: Docker becomes a prerequisite for two lessons; TypeScript-only learners get Python exercises from Module 2 on, stated in the module introduction.
