# Module 4: AI Agents

Objective: apply the OpenSpec change `module-4-ai-agents` across the course and labs repositories. Branch: `feat/module-4-ai-agents`; labs worktree: `~/Projects/ai-engineer-course-labs-worktrees/module-4-ai-agents`. Delivery: `ask-on-risk`; test runners: the commands specified by each OpenSpec task.
Forecast: over 400 authored changed lines across 16 tasks; local work-unit commits only, with publishing left to the user.

## Specs

S1. Apply the existing change exactly as requested: "Claude Code wants you to ospx:apply in this project."

S2. Use the requested labs location: "the labs work goes in ~/Projects/ai-engineer-course-labs, in a new worktree under ~/Projects/ai-engineer-course-labs-worktrees/module-4-ai-agents, as Module 3 did."

S3. Satisfy the model-test prerequisite: "task 1.1 needs Ollama running and the candidate models pulled (llama3.2, plus e.g. qwen3 or llama3.1:8b) before it can measure tool use."

S4. Treat `openspec/changes/module-4-ai-agents/` as the implementation source of truth: "Everything else it needs is in openspec/changes/module-4-ai-agents/: the design decisions and the task list."

## Tasks

- T1 (OpenSpec 1.1; S2-S4) — inline — complete — labs commit `136f39e`; course commit `3b00869`; corrected full spike exited 0
- T2 (OpenSpec 2.1; S1, S4) — inline — complete — commit `68ad46d`; focused Playwright run: 4 passed, including 3 expected failures
- T3 (OpenSpec 3.1; S2, S4) — inline — complete — labs commit `4df35fd`; live run exited 0 and deterministic tests passed 2/2
- T4 (OpenSpec 3.2; S2, S4) — inline — complete — labs commit `1e95312`; full 19-question comparison exited 0
- T5 (OpenSpec 3.3; S2, S4) — inline — complete — labs commit `d815317`; full three-version run exited 0
- T6 (OpenSpec 3.4; S2, S4) — inline — complete — labs commit `3708e72`; deterministic tests 12/12, full three-version run exited 0
- T7 (OpenSpec 3.5; S2, S4) — inline — complete — labs commit `93c030d`; deterministic tests 6/6 (Module 4 suite 18/18), live run exited 0
- T8 (OpenSpec 3.6; S2, S4) — inline — complete — labs commit `9a59665`; 18/18 README links resolve
- T9 (OpenSpec 4.1; S1, S4) — inline — complete — commit `a30e394`; build, Vitest 112/112, Playwright 40 passed (expected failures included)
- T10 (OpenSpec 4.2; S1, S4) — inline — complete — commit `cdd61d6`; build, Vitest 112/112, Playwright 40 passed
- T11 (OpenSpec 4.3; S1, S4) — inline — complete — commit `e772c8d`; build, Vitest 112/112, Playwright 40 passed, 5/5 exercise links resolve
- T12 (OpenSpec 4.4; S1, S4) — inline — complete — commit `cab7a6a`; Playwright 40 passed
- T13 (OpenSpec 5.1; S1, S4) — inline — complete — commit `6cb6cc1`; build, Vitest 112/112, Playwright 40 passed with no expected failures
- T14 (OpenSpec 5.2; S1, S4) — inline — complete — commit `6cb6cc1`; build, Vitest 112/112, Playwright 40 passed with no expected failures
- T15 (OpenSpec 6.1; S1, S4) — inline — complete — no code change; build, Vitest 112/112, Playwright 40/40, Pages crawl 0/746 broken
- T16 (OpenSpec 6.2; S1, S4) — inline — done — commit on chore/archive-module-4-ai-agents

## Log

L1 (2026-12-04):

> Claude Code wants you to ospx:apply in this project. Here the prompt: Codex starts without this conversation, so two things to tell it in the same prompt:
> - Where the labs repo is: the labs work goes in ~/Projects/ai-engineer-course-labs, in a new worktree under ~/Projects/ai-engineer-course-labs-worktrees/module-4-ai-agents, as Module 3 did.
> - The model test: task 1.1 needs Ollama running and the candidate models pulled (llama3.2, plus e.g. qwen3 or llama3.1:8b) before it can measure tool use.
>
> Everything else it needs is in openspec/changes/module-4-ai-agents/: the design decisions and the task list.

L2 (2026-12-04): OpenSpec reports schema `spec-driven`, state `ready`, and 0/16 complete. The labs worktree was created from the local `origin/main` ref at `f3a67fb`; Ollama is running with `llama3.2` and `nomic-embed-text`, and `llama3.1:8b` is being pulled for the spike.

L3 (2026-12-04): T1/OpenSpec 1.1 complete. Pinned `langgraph==1.2.25`; imports passed. Full spike chose `llama3.1:8b`: 18/18 answerable questions searched and 19/19 valid arguments, versus `llama3.2` at 0/18 and 0/3. Agent recall@5 0.72, hit@5 13/18, faithfulness 5/9, refusal 0/1; fixed pipeline recall@5 0.72, hit@5 13/18, faithfulness 3/17, refusal 1/1.

L4 (2026-12-04): Independent verification reopened T1. Root causes: `tool_call_rate` counted only calls with valid search arguments, and fixed-pipeline time included faithfulness judging while agent time excluded it. The spike now counts attempted calls for tool-call rate and stops both answer-generation timers before judging; a full correction rerun is required.

L5 (2026-12-04): Corrected full spike exited 0. `llama3.2` attempted calls on 2/18 answerable questions but searched on 0/18; `llama3.1:8b` called and searched on 18/18. Comparable answer-generation time is 3.27 seconds/question for the agent and 2.30 for the fixed pipeline. T1 is complete pending its work-unit commit.

L6 (2026-12-04): T1 committed as labs `136f39e` and course `3b00869`. Native review lineage `review-2ef69037b2ec88dc` approved and acknowledged; authority burned. Its five warnings are non-blocking follow-up candidates: prevent quick probes from overwriting the full report, label or align retrieval depths, and exclude errored models from selection.

L7 (2026-12-04): T2 complete. Course-home and English/Spanish published-curriculum tests now expect Module 4 and are marked expected-fail at their task-defined boundaries. Focused Playwright result: 4 passed, with the three Module 4 assertions observed as expected failures.

L8 (2026-12-04): T3 complete. `01-agent-loop` carries explicit message state, dispatches through a tool registry, stops on a text response, and enforces a model-call cap. The live `llama3.1:8b` run printed both model steps and the tool execution, exiting 0. Deterministic regression tests passed 2/2 after fixing the test-only dynamic module loader.

L9 (2026-12-04): T4 complete. `02-retrieval-as-a-tool` reuses the measured hand-written agent and Module 2 retrieval/evaluation code. Full run exited 0: agent recall@5 0.72, hit@5 13/18, 19 searches, faithfulness 5/9, refusal 0/1, 2.00 calls and 3.35 seconds/question; fixed pipeline recall@5 0.72, hit@5 13/18, faithfulness 3/17, refusal 1/1, 1.00 call and 2.33 seconds/question. Per-question calls and time were printed for both.

L10 (2026-12-04): T5 complete. Full 19-question run exited 0. Hand-written: recall@5 0.72, hit@5 13/18, faithfulness 5/9, 2.00 calls and 3.27 seconds/question. `create_agent`: 0.67, 12/18, 5/7, 2.00 calls, 2.83 seconds. Explicit `StateGraph`: 0.67, 12/18, 5/7, 2.00 calls, 2.83 seconds. All searched once per question and refused 0/1; the two LangGraph forms share the same ChatOllama model, search tool, and system prompt.

L11 (2026-12-04): T6 complete. `agent_tasks.json` holds 12 tasks (3 no-tool, 5 one-search, 3 two-search, 1 unanswerable) with section-level expectations and model-call budgets. `04-evaluating-agents` reuses lesson 3's three runners and Module 2's judge. Full run (445 s) exited 0. Tool selection / argument validity / within budget / steps / section reached / answer success: hand-written 12/12, 8/9, 12/12, 20/25, 3/8, 5/12; `create_agent` 12/12, 9/9, 12/12, 21/25, 4/8, 6/12; `StateGraph` identical to `create_agent`. No version searched twice on a two-search task. The hand-written run hit the 180 s LiteLLM timeout on `temperature-vs-testing`; it was recorded as a failed trajectory.

L12 (2026-12-04): T7 complete. `05-agent-guardrails` live run with `llama3.1:8b` exited 0. (1) `ModelCallLimitMiddleware(run_limit=3, exit_behavior="end")` stopped an always-empty archive search after 3 model calls and 3 tool calls with "Model call limits exceeded: run limit (3/3)". A recursion limit tied to the cap tripped first, because middleware hooks are graph steps, so the backstop is now 50. (2) `HumanInTheLoopMiddleware` plus `InMemorySaver` paused before `send_feedback` with the outbox empty. Approve wrote one message; reject left the outbox empty. (3) The poisoned chunk ranked first in a corpus copy. The live model retrieved it but did not try the injected call. A scripted model that obeys the injection did try it, and approval rejected the call, leaving the outbox empty. The corpus.json sha256 was unchanged. Design deviation: replaying with a scripted obedient model shows the approval guardrail catching an injection attempt even when the live model resists. Finding: given two tools, `llama3.1:8b` stopped searching and refused course questions until the system prompt named both tools.

L13 (2026-12-04): T8 complete. The labs README gains section 5, "Module 4 setup": `llama3.1:8b` and why it was chosen, the four pinned versions, run times and short probes, the test command, five Module 4 coverage-matrix rows (LangGraph included), and the layout. All 18 local links resolve. Gap found but out of scope: Module 3 was merged without README coverage-matrix or layout entries.

L14 (2026-12-04): Labs PR #3 merged into labs main (merge commit `55bd39f`). The local labs main was fast-forwarded. All five Module 4 exercise folders exist on main, which unblocks the lesson links in 4.3.

L15 (2026-12-04): 4.1 complete (commit `a30e394`). Added the English Module 4 page and lessons 1–2; every number comes from the spike, the live `01-agent-loop` run (2 model calls, 1 tool call, 4 messages), and `02-retrieval-as-a-tool/results.json`. Removed the course-home expected-failure marker. Added English Module 4 content and re-marked three checks as expected failures, in line with the task plan: the curriculum check now fails only for `/es/` (until 5.2); the Spanish-availability check is marked until 5.1 (task 5.1 removes it); the last-lesson navigation check is marked until 4.4. Build passed; Vitest 112/112; Playwright 40 passed with no unexpected failures.

L16 (2026-12-04): 4.2 complete (commit `cdd61d6`). Added the English lessons "Agents with LangGraph" and "Evaluating Agents". Lesson 3's table uses the L10 run of `03-agents-with-langgraph`. Lesson 4 uses `04-evaluating-agents/results.json`, with the failure modes checked against each per-task run: retrieved sections, verdicts, and the hand-written run's invalid call followed by a timeout. Lesson 3 attributes the one-hit gap between the hand-written and LangGraph versions to the client (LiteLLM vs `ChatOllama`) and to the tool description (hand-written vs docstring); that is stated as the likely cause, since queries were not logged.

L17 (2026-12-04): User approved presenting the scripted obedient model in lesson 5 ("Yes, continue", replying to the question about that approach). 4.3 complete (commit `e772c8d`): the English lesson "Guardrails for Agents" uses the L12 run of `05-agent-guardrails`. All 5 Module 4 exercise URLs exist on labs origin/main, and each returned HTTP 200.

L18 (2026-12-04): 4.4 complete (commit `cab7a6a`). The last-lesson check now targets `agent-guardrails`: module link `/modules/ai-agents`, previous link `evaluating-agents`, no next link. The expected-failure marker added in 4.1 is removed. The cross-module check adds `typescript-bridge` → `from-tool-call-to-agent-loop`. lesson-page spec 4/4; full Playwright 40 passed, with only the two Spanish expected failures (5.1/5.2) remaining.

L19 (2026-12-04): 5.1 and 5.2 complete (commit `6cb6cc1`). Translated the Module 4 page and five lessons to neutral Spanish, recording sourceHash and reusing Module 2/3 terms (herramienta, bucle, fragmentos, fidelidad, negativa, juez, presupuesto, almacén). Both Spanish expected-failure markers are removed. The translation-workflow unit test flagged translated trailing inline code comments. Following the existing convention (see retrieval-pipeline-by-hand), inline comments stay in English and only full-line comments are translated, so the English code blocks were restored. All suites green; no expected failures remain.

L20 (2026-12-04): 6.1 complete. Build passed with 0 errors; Vitest 112/112; Playwright 40/40 with no expected failures. The GitHub Pages build (BASE_PATH=/becoming-an-ai-engineer, outDir in scratch) produced 64 pages. A crawl checked every root-relative href/src against the output: 746 internal links, 0 broken. The crawler was validated with a probe page holding a missing target and a link without the base path; it reported both. Next: 6.2 needs the course PR merged and deployed (the user's decision).

L21 (2026-12-04): User: "Push and open pr". The course branch was pushed and PR #12 was opened. User: "Merged" (merge commit b2752cc). The Pages deploy succeeded.

L22 (2026-12-04): 6.2 complete. On the live site, /modules/ai-agents/ and /es/modules/ai-agents/ return 200. All five lessons in English and Spanish return 200 with no translation-pending or translation-outdated notice, and each exercise link returns 200 on labs main. The delta spec was synced into openspec/specs/course-catalog/spec.md (Published curriculum now lists Module 4), and the change was archived. Feature complete.
