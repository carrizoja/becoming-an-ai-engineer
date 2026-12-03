# Proposal

## Why

The author is moving from fullstack engineering (Python, NestJS, React) into AI engineering. A SWOT analysis found missing specialized skills (LLM frameworks, RAG, fine-tuning, MLOps, vector databases, prompt engineering) and no public AI portfolio. A bilingual "learning in public" course closes both gaps: every module produces a public project for the author and a lesson for other learners. This first change ships the course site and the first two modules so the course can start publishing.

## What Changes

- New static course website built with Astro, Tailwind CSS, and MDX, with React islands for interactive pieces only.
- Course structure: modules made of ordered lessons, each lesson linking to a runnable exercise in a public repository.
- Bilingual content: US English is the primary language and source of truth, served without a URL prefix; Spanish is served under `/es/`. Code, identifiers, and repositories stay in English.
- Provider-agnostic in-browser LLM playground: Ollama (local, free) is the default; learners may use their own API key for a hosted provider. Keys stay in the learner's browser and are never sent to a course server.
- Launch content: Module 0 (Foundations) and Module 1 (Prompt Engineering), in both languages.
- No backend and no database at launch. PostgreSQL + pgvector is deferred to Module 3 (RAG course chatbot) and is out of scope here.

Out of scope: user accounts, progress sync across devices, paid hosted demos, modules M2–M6 and the capstone, the course chatbot.

## Capabilities

### New Capabilities
- `course-catalog`: modules and lessons — structure, ordering, navigation, lesson pages, and links to exercise repositories.
- `localization`: language routing, language switching, the English-as-source-of-truth rule, and handling of missing or outdated translations.
- `llm-playground`: in-browser interactive prompt playground — provider selection, Ollama default, bring-your-own-key handling, and key privacy guarantees.

### Modified Capabilities
<!-- None: this is the first change in the project. -->

## Impact

- New Astro project at the repository root (site source, content collections, React islands).
- New dependencies: Astro, Tailwind CSS, MDX integration, React integration, a provider-agnostic LLM client for the browser.
- Content: M0 and M1 lessons in `en` and `es`.
- External: static hosting (no server runtime); public exercise repositories on GitHub; learners optionally run Ollama locally (requires the `OLLAMA_ORIGINS` setting for browser access).
- Assumptions (not yet confirmed by the author): Spanish uses a neutral variant rather than es-AR; launch includes only M0 and M1.
