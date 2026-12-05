# Tasks

## 1. Spike

- [x] 1.1 Spike in the labs repository against local Ollama. Fill in the "Spike checklist" section of `design.md`:
  - Pin `langgraph` with Module 3's LangChain pins, and confirm `create_agent`, `HumanInTheLoopMiddleware`, and `ModelCallLimitMiddleware` import.
  - Confirm Module 2's `rag` package imports from a Module 4 script with `uv run`.
  - Run a search-tool agent on the 19 questions with `llama3.2` and one or two larger local models that support tools. For each, record the tool-call rate on answerable questions, valid-argument rate, and run time. Choose the module's chat model.
  - Record the agent's recall@5, hit@5, searches per question, faithfulness, and refusal, next to the fixed pipeline with the same model.

## 2. Site: published curriculum

- [x] 2.1 Update the published-curriculum and course-home e2e checks for five modules (Module 4: "AI Agents" / "Agentes de IA"). Mark the curriculum check as expected to fail until task 5.2, and the course-home check until task 4.1; verify `npm run test:e2e` shows them as expected failures.

## 3. Labs: Module 4 exercises (labs repository)

- [x] 3.1 Add `module-04-ai-agents` with its bootstrap module and exercise `01-agent-loop`: a hand-written agent loop (state, tool registry, step cap, stop condition) extending Module 1's; verify it exits 0 and prints each step of one run.
- [x] 3.2 Add exercise `02-retrieval-as-a-tool`: Module 2's retriever as a search tool, run on the 19 questions next to the fixed pipeline; verify it exits 0 and prints recall@5, hit@5, searches per question, faithfulness, refusal, and model calls and time per question for both.
- [x] 3.3 Add exercise `03-agents-with-langgraph`: the same agent with `create_agent` and as an explicit `StateGraph`, sharing the tool, prompt, and model; verify it exits 0 and prints lesson 2's metrics for the hand-written loop and both LangGraph versions.
- [x] 3.4 Add `agent_tasks.json` (about 12 tasks: no tool, one search, two searches, one unanswerable) and exercise `04-evaluating-agents`, which scores the trajectories of all three agent versions; verify it exits 0 and prints tool-selection accuracy, argument validity, steps against budget, section reached, and answer success per version.
- [x] 3.5 Add exercise `05-agent-guardrails`: a model-call cap, human approval on a side-effect stub tool (approve and reject paths), and a poisoned chunk in a corpus copy; verify it exits 0, shows each guardrail acting, and leaves Module 2's `corpus.json` unchanged.
- [x] 3.6 Update the labs README: the Module 4 setup, the chosen chat model, pinned versions, and the LangGraph coverage-matrix row; verify every link resolves to an existing folder.

## 4. Module 4 lessons (English)

- [x] 4.1 Write the Module 4 module page and lessons 1-2 (From tool call to agent loop; Retrieval as a tool), with exercises declared (`languages: ["python"]`); remove the expected-failure marker from the course-home check; verify `npm run build`, the content-collection tests, and the course-home check pass, and every number matches the exercise output.
- [x] 4.2 Write lessons 3-4 (Agents with LangGraph; Evaluating agents); verify the build passes and every number matches the exercise output.
- [x] 4.3 Write lesson 5 (Guardrails for agents); verify the build passes, every number matches the exercise output, and every Module 4 exercise link resolves in the labs repository.
- [x] 4.4 Update the last-lesson navigation e2e check to Module 4's last lesson, and the cross-module check from Module 3's last lesson to Module 4's first; verify `npm run test:e2e`.

## 5. Translation

- [x] 5.1 Translate the Module 4 page and the five lessons to Spanish with `sourceHash` recorded, using the terms from the Module 2 and 3 translations; remove the expected-failure marker from the Spanish-availability check; verify the translation workflow test and that check pass.
- [x] 5.2 Remove the expected-failure marker from the published-curriculum check; verify it passes.

## 6. Integration

- [x] 6.1 Run the build, Vitest, and Playwright suites, and crawl the GitHub Pages base-path build for broken internal links; verify all pass and 0 links are broken.
- [x] 6.2 After merge and deploy, open Module 4 on the live site in English and Spanish; confirm every lesson loads with no translation notice and every exercise link resolves.

## Workflow follow-up

- Merge the labs branch before ticking 4.3, because the lessons link to its folders on `main`.
- Task 5.1 makes the `/es/` curriculum check pass, so do 5.1 and 5.2 together.
- Archive the change with `/opsx:archive` after 6.2.
