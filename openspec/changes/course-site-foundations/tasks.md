# Tasks

## 1. Project setup

- [x] 1.1 Initialize git and a new Astro project (TypeScript strict) at the repository root; verify `npm run build` produces `dist/` with no errors
- [x] 1.2 Add the MDX, React, and Tailwind CSS v4 integrations; verify a sample MDX page with a Tailwind class and a React island builds and renders
- [x] 1.3 Add the test runners (Vitest for logic and components, Playwright for page behavior) with one passing smoke test each; verify `npm test` and `npm run test:e2e` pass

## 2. Course catalog

- [x] 2.1 Define the modules and lessons content collections with typed frontmatter (number, order, title, summary, published, reading time, exercise link, access paths); verify a lesson with missing required frontmatter fails the build
- [x] 2.2 Build the course home page listing published modules in order; verify with tests that modules are ordered and an unpublished module is absent and has no built page
- [x] 2.3 Build the module page listing its lessons in order with reading time; verify with a test against a fixture module
- [x] 2.4 Build the lesson page with previous/next links across module boundaries and a link to its module; verify the first-lesson and last-lesson-of-module scenarios with tests
- [x] 2.5 Render the exercise section (repository link and supported access paths) only when a lesson declares an exercise; verify both scenarios with tests
- [x] 2.6 Document how to add a module and a lesson in `CONTRIBUTING.md`; verify by adding a fixture lesson following only that document

## 3. Localization

- [x] 3.1 Configure Astro i18n (`en` default without prefix, `es` under `/es/`) and set `lang` per page; verify `/lessons/<slug>` declares `en-US` and `/es/lessons/<slug>` declares `es`
- [x] 3.2 Add UI string dictionaries for both languages for all site chrome; verify a test fails when a key exists in one language but not the other
- [x] 3.3 Implement the language switcher (same page when translated, otherwise the target language's course home); verify both scenarios with Playwright
- [x] 3.4 Implement the missing-translation fallback (English content, Spanish pending notice at the Spanish URL); verify with a fixture lesson that has no Spanish file
- [x] 3.5 Implement `sourceHash` translation tracking and the outdated notice, plus a script that prints the current hash of an English lesson; verify in-sync and outdated scenarios with tests
- [x] 3.6 Document the translation workflow (translate, record `sourceHash`, keep code identical except comments) in `CONTRIBUTING.md`; verify by translating one fixture lesson following only that document

## 4. LLM playground

- [x] 4.1 Spike: confirm which hosted providers accept direct browser requests through the AI SDK (and any required opt-in headers) and that a browser can stream from local Ollama with `OLLAMA_ORIGINS` set; record results and the chosen provider list in `design.md`
- [x] 4.2 Build the playground React island with prompt editing, run, and streamed output, using Ollama by default; verify with component tests against a mocked streaming provider and a manual run against local Ollama
- [x] 4.3 Add hosted provider selection and API key entry stored in `sessionStorage` with a clear-key control and a notice of where the key is kept; verify session-only storage and clearing with tests
- [x] 4.4 Add a Content Security Policy whose `connect-src` allows only local Ollama and the verified provider hosts; verify with Playwright that a run sends the key only to the selected provider and that no other request carries it
- [x] 4.5 Implement error categories (invalid key, rate limit, model not found, network, Ollama unreachable) and the Ollama setup guidance with the switch-to-hosted option; verify each category with mocked responses and that no message contains the key
- [x] 4.6 Document the playground for lesson authors (how to embed it and set a starting prompt) in `CONTRIBUTING.md`; verify by embedding it in a fixture lesson following only that document

## 5. Visual design

- [x] 5.1 Define the visual direction and Tailwind design tokens (color, type, spacing) and apply them to the layout, home, module, lesson, and playground; verify both languages render without layout breaks at mobile and desktop widths

## 6. Launch content

- [x] 6.1 Create the public labs repository with a README covering Ollama setup (including `OLLAMA_ORIGINS`) and the own-key path for Python (LiteLLM) and TypeScript (AI SDK); verify a fresh clone runs the hello-world exercise against Ollama
- [x] 6.2 Write Module 0 (Foundations) lessons in English: what an LLM is, tokens and context windows, embeddings at a glance, calling a model through a provider-agnostic API, and local models with Ollama; verify each lesson builds and links a working exercise
- [x] 6.3 Write Module 1 (Prompt Engineering) lessons in English: prompt anatomy, few-shot prompting, structured output, tool calling basics, and testing prompts; verify each lesson builds, embeds a playground where useful, and links a working exercise
- [x] 6.4 Translate all M0 and M1 lessons to Spanish with recorded `sourceHash`; verify no outdated or pending notices appear in the launch build
- [x] 6.5 Add the "learning in public" introduction to the course home in both languages; verify it renders on `/` and `/es/`

## 7. Integration and release

- [x] 7.1 Run the full Vitest and Playwright suites against a production build; verify both pass and the launch build lists exactly Module 0 and Module 1 in both languages
- [ ] 7.2 Deploy the static build to the chosen host; verify the live site serves `/`, `/es/`, and a playground run against local Ollama from the live origin

## Workflow follow-up

- Archive the change after implementation and review are complete.
