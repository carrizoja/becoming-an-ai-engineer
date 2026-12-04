# Tasks

## 1. Spike

- [x] 1.1 Spike in the labs repository against local Ollama. Fill in the "Spike checklist" section of `design.md`:
  - Pin the LangChain, LlamaIndex, and LangChain.js versions.
  - Confirm the Module 2 `rag` package imports from a Module 3 script with `uv run`.
  - Measure LangChain and LlamaIndex recall@5 and hit@5 on the 79 Module 2 chunks.
  - Record each framework's default splitter settings and its section-level results on default chunks.
  - Check whether LlamaIndex still ships a citation query engine, and record its default prompt.
  - Check the `PGVectorStore` id type, and measure TypeScript recall@5 and hit@5.

## 2. Site: published curriculum

- [x] 2.1 Update the published-curriculum and course-home e2e checks for four modules (Module 3: "RAG Frameworks" / "Frameworks de RAG"). Mark the curriculum check as expected to fail until task 5.2, and the course-home check until task 4.1; verify `npm run test:e2e` shows them as expected failures.

## 3. Labs: Module 3 exercises (labs repository)

- [x] 3.1 Add `module-03-rag-frameworks` with the bootstrap module that imports Module 2's `rag` package, and exercise `01-what-frameworks-replace`, which maps the by-hand pipeline onto both frameworks' abstractions; verify it runs with `uv run` and exits 0.
- [x] 3.2 Add exercise `02-rag-with-langchain`: the 79 chunks as Documents in Chroma (cosine), a retrieve-then-answer chain with Module 2's citation prompt, and scoring with Module 2's evaluation; verify it exits 0 and prints recall@5, hit@5, and faithfulness next to the Module 2 baseline.
- [x] 3.3 Add exercise `03-rag-with-llamaindex`: the 79 chunks as TextNodes in Chroma, a query engine with the built-in citation prompt and with Module 2's prompt, and the same scoring; verify it exits 0 and prints both prompt variants next to the baseline.
- [x] 3.4 Add exercise `04-framework-defaults`: raw section text through each framework's default splitter, scored at section level, with the baseline at section level; show each framework's default prompt without scoring it (LangChain 1.x ships none, and LlamaIndex's default asks for no citations, so Module 2's checker cannot verify its answers); verify it exits 0 and prints one table with all three.
- [x] 3.5 Add exercise `05-typescript-bridge` (LangChain.js, PGVectorStore on Module 2's Docker Compose pgvector); verify it exits 0 against the running service and prints recall@5 and hit@5 that match the Python LangChain run.
- [x] 3.6 Update the labs README: the Module 3 setup, pinned versions, and coverage-matrix rows for LangChain, LlamaIndex, and LangChain.js; verify every link resolves to an existing folder.

## 4. Module 3 lessons (English)

- [x] 4.1 Write the Module 3 module page and lessons 1-2 (What a framework replaces; RAG with LangChain), with exercises declared (`languages: ["python"]`); remove the expected-failure marker from the course-home check; verify `npm run build`, the content-collection tests, and the course-home check pass, and every number matches the spike or exercise output.
- [ ] 4.2 Write lessons 3-4 (RAG with LlamaIndex; Framework defaults versus your choices); verify the build passes and every number matches the exercise output.
- [ ] 4.3 Write lesson 5 (TypeScript bridge), with `languages: ["typescript"]` and `services: ["docker"]`; verify the build, that the exercise section shows TypeScript and Docker, and that every Module 3 exercise link resolves in the labs repository.
- [ ] 4.4 Update the last-lesson navigation e2e check to Module 3's last lesson; verify `npm run test:e2e`.

## 5. Translation

- [ ] 5.1 Translate the Module 3 page and the five lessons to Spanish with `sourceHash` recorded, using the terms from the Module 2 translations; remove the expected-failure marker from the Spanish-availability check; verify the translation workflow test and that check pass.
- [ ] 5.2 Remove the expected-failure marker from the published-curriculum check; verify it passes.

## 6. Integration

- [ ] 6.1 Run the build, Vitest, and Playwright suites, and crawl the GitHub Pages base-path build for broken internal links; verify all pass and 0 links are broken.
- [ ] 6.2 After merge and deploy, open Module 3 on the live site in English and Spanish; confirm every lesson loads with no translation notice and every exercise link resolves.

## Workflow follow-up

- Push the labs repository before the site PR, because the lessons link to its folders.
- Archive the change with `/opsx:archive` after 6.2.
