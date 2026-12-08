# Learner progress dashboard

Objective: apply the OpenSpec change `learner-progress-dashboard` to the course site. Branch: `feat/learner-progress-dashboard`. Delivery: `ask-on-risk`; test runners: `npm test` (Vitest) and `npm run test:e2e` (Playwright), as each OpenSpec task names.
Forecast: about 600-900 authored changed lines across 8 tasks; local work-unit commits only, with publishing left to the user.

## Specs

S1. "I would like a dashboard for the entire website showing to the student their own progress in the course."

S2. Where it lives: "Page on the course site".

S3. How a lesson counts as completed: "Mark as complete (Recommended)" — a button at the end of each lesson, saved in the browser.

S4. Treat `openspec/changes/learner-progress-dashboard/` (proposal, spec delta, design, tasks) as the implementation source of truth.

## Tasks

- T1 (OpenSpec 1.1; S3-S4) — inline — done (see L3)
- T2 (OpenSpec 1.2; S1, S4) — inline — done (see L4)
- T3 (OpenSpec 2.1; S3-S4) — inline — done (see L5)
- T4 (OpenSpec 3.1; S1-S2, S4) — inline — pending
- T5 (OpenSpec 3.2; S4) — inline — pending
- T6 (OpenSpec 4.1; S1, S4) — inline — pending
- T7 (OpenSpec 5.1; S4) — inline — pending
- T8 (OpenSpec 5.2; S4) — inline — pending

## Log

L1 (2026-12-08): "Go with 1.1 new feature: add to openspec a dashboard with reports and progress visualization. Ask me about that if you have any questions" — clarified: "Sorr, I wanted to say that I would like a dashboard for the entire website showing to the student their own progress in the course."; answers "Page on the course site" and "Mark as complete (Recommended)". Proposal d2eb0d8.

L2 (2026-12-08): "Start with the dashboard." — T1 started.

L3 (2026-12-08): T1 — `src/lib/progress/store.ts` (`loadProgress`, `markComplete`, `unmarkComplete`, `resetProgress`, `subscribe`; `{ version: 1, completed: { slug: ISO date } }` under `ai-engineer-course:progress`; removes the key when empty; malformed, unknown-version, or wrong-shape data reads as empty; blocked storage or a failed write reports `{ available: false }` and keeps nothing in memory; same-tab custom event and other-tab `storage` event, including `key: null`). RED: the 18 tests in `tests/unit/progress-store.test.ts` failed with the module missing; GREEN: 18 passed. Full Vitest: 28 files, 130 passed; `tsc --noEmit` exit 0. Risk: none (new module; no shared code changed).

L4 (2026-12-08): "Go ahead with task 1.2" — T2: `src/lib/progress/summary.ts`, `summarizeProgress(modules, completed)`: overall and per-module completed/total, `courseComplete` (only when total > 0), and `next` (first lesson not completed in module-number then lesson-order order). Input is plain `{ slug, number, lessons: { slug, order } }` so islands can take it as props; totals come only from the input, so unpublished slugs are ignored; inputs are not mutated. RED: 7 tests in `tests/unit/progress-summary.test.ts` failed (module missing); GREEN: 7 passed. Full Vitest: 29 files, 137 passed; `tsc --noEmit` exit 0. Risk: none (new module).

L5 (2026-12-08): "Go ahead with task 2.1" — T3:
- `src/components/LessonCompletion.tsx` (React island, `client:load`, after the exercise section in `LessonPageView.astro`).
- Five UI strings in `src/lib/ui-strings.ts` in both languages: "Mark as complete"/"Marcar como completada", "Completed ✓"/"Completada ✓", "Undo"/"Deshacer", "Your progress cannot be saved in this browser."/"No se puede guardar tu progreso en este navegador.", and region label "Lesson progress"/"Progreso de la lección".
- Decision: two states with one live region that stays mounted, instead of an `aria-pressed` toggle; design.md and tasks.md 2.1 updated to match.
- Checks:
  - RED: the 8 component tests in `tests/unit/lesson-completion.test.tsx` failed with the component missing. GREEN: 9 passed, including the added live-region test.
  - e2e `tests/e2e/lesson-completion.spec.ts`: 3 checks (reload, English to Spanish, undo). They were written after the control was mounted, so RED was not observed for them.
  - Full Playwright: 43 passed. Full Vitest: 30 files, 146 passed. `tsc --noEmit` exit 0.
  - Screenshot check of both states on the built page.
- Risk: none. The lesson page and UI strings are shared, but both changes are additive and every existing lesson-page and UI-strings check still passes.

Next: T4 (OpenSpec 3.1, dashboard pages and header link).
