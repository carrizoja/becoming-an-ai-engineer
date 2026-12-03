# rag-playground Specification

## Purpose

Lets learners run retrieval-augmented generation in the browser and see every stage: which chunks were indexed, which were retrieved for a question and how closely they matched, and how the answer cites them.

## Requirements

### Requirement: Playground indexes a visible corpus
The RAG playground SHALL show the corpus it searches, name its source documents, and report how many chunks it indexed before answering questions.

#### Scenario: Learner builds the index
- **WHEN** a learner opens a lesson with the RAG playground and starts indexing with a working provider
- **THEN** the playground reports progress while indexing and, when done, shows the number of chunks and the source documents they came from

### Requirement: Retrieved chunks are shown with scores and sources
For each question, the playground SHALL show the retrieved chunks in rank order, each with its similarity score, its source document, and its text, and SHALL let the learner choose how many chunks to retrieve.

#### Scenario: Learner asks a question
- **WHEN** a learner asks a question after indexing, with the number of chunks set to 3
- **THEN** the playground shows exactly 3 chunks ordered from highest to lowest score, each with its score, source, and text

### Requirement: Answers cite the retrieved chunks
The playground SHALL generate an answer from the question and the retrieved chunks only, and SHALL mark which retrieved chunks the answer cites.

#### Scenario: Answer with citations
- **WHEN** the model answers using retrieved chunks 1 and 3
- **THEN** the answer shows citation markers for chunks 1 and 3, and those chunks are highlighted in the retrieved list

#### Scenario: Question the corpus cannot answer
- **WHEN** no retrieved chunk contains the answer to the question
- **THEN** the playground shows a message that the sources do not contain the answer instead of an uncited answer

### Requirement: Providers that support embeddings
The RAG playground SHALL offer only providers that can create embeddings, with local Ollama as the default, and SHALL use the same provider's embedding model for indexing and for questions.

#### Scenario: Default provider
- **WHEN** a learner opens the RAG playground for the first time
- **THEN** local Ollama is selected and no API key is requested

#### Scenario: Provider without embeddings
- **WHEN** a learner looks for Anthropic in the RAG playground's provider list
- **THEN** Anthropic is not listed, and the playground explains that it offers only providers with an embeddings API

#### Scenario: Provider changed after indexing
- **WHEN** a learner switches provider after building the index
- **THEN** the playground discards the index and asks the learner to index again before asking questions

### Requirement: Key privacy matches the LLM playground
The RAG playground SHALL follow the LLM playground's key rules: keys stay in the browser session, are sent only to the chosen provider, and never appear in the page, the console, or error messages.

#### Scenario: Hosted provider with own key
- **WHEN** a learner indexes and asks a question with OpenAI and their own key
- **THEN** every request carrying the key goes only to the OpenAI API, and the key is not present in the page HTML or console output

### Requirement: Failures are explained
The RAG playground SHALL show the same error categories and Ollama setup guidance as the LLM playground, and SHALL name a missing local embedding model with the command to download it.

#### Scenario: Ollama embedding model missing
- **WHEN** indexing with Ollama fails because the embedding model is not installed
- **THEN** the playground names the missing model and shows the command to download it
