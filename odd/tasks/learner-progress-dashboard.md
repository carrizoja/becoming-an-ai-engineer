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
- T4 (OpenSpec 3.1; S1-S2, S4) — inline — done (see L6)
- T5 (OpenSpec 3.2; S4) — inline — done (see L7)
- T6 (OpenSpec 4.1; S1, S4) — inline — done (see L8)
- T7 (OpenSpec 5.1; S4) — inline — done (see L9)
- T8 (OpenSpec 5.2; S4) — inline — done (see L12)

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

L6 (2026-12-08): "Go ahead" — T4:
- New files:
  - `src/components/ProgressDashboard.tsx` (island: overall bar, per-module bars and links in order, Continue link, course-complete message, reset through a modal `<dialog>` with focus returned after it closes, "kept in this browser only" note, storage-unavailable message);
  - `src/components/ProgressPage.astro` (curriculum from `getLocalizedModules`/`getLocalizedLessonsForModule`, plus `<noscript>` message);
  - `src/pages/progress.astro` and `src/pages/es/progress.astro`;
  - `src/lib/progress/format.ts` (`fillTemplate`).
- Changes to existing files: `getProgressPath` in `catalog.ts`; 16 UI strings in each language; a "My progress"/"Mi progreso" header link in `BaseLayout.astro` with `aria-current`.
- Found while checking screenshots:
  - Tailwind 4 with this theme's `--spacing-block: 1.5rem` turns the class `inline-block` into `display: inline-block` AND `inline-size: 1.5rem`, so used `inline-flex`.
  - `<progress>` needed explicit track and value colours.
  - The modal `<dialog>` needed `m-auto` to be centred.
  - The header was cramped at 375 px, so the nav now wraps below the title, with no-wrap links. No horizontal overflow on the Spanish dashboard or an English lesson.
- e2e: Playwright's `javaScriptEnabled: false` does not render `<noscript>` in Chromium, so the no-JS message is checked in the server HTML.
- Checks:
  - RED: 12 unit tests in `tests/unit/progress-dashboard.test.tsx` failed with the component missing. GREEN: 12 passed.
  - e2e `tests/e2e/progress-dashboard.spec.ts`: 9 checks (new learner, partial learner, lesson to dashboard, reset confirm, cancel with focus return, Escape, Spanish header link, language switcher, no-JS). One real failure fixed (focus return).
  - Full Vitest: 31 files, 158 passed. Full Playwright: 52 passed. `tsc --noEmit` exit 0. Screenshots of desktop, dialog, and 375 px checked.
- Risk: none. The header layout is shared by every page, but the change is visual, and every existing layout, language-switcher, and navigation check passes.

L7 (2026-12-08): "Go ahead with 3.2" — T5: `tests/e2e/progress-privacy.spec.ts`.
- The check: mark two lessons complete (one English, one Spanish), open both dashboards, and reset, then check every request's URL, headers, and body for the storage key, the stored JSON (raw and URL-encoded), and each stored date (raw and URL-encoded). Lesson slugs are not markers, because they appear in page URLs. It also checks that no request goes to another origin, no request sends a cookie, and the context has no cookies.
- The control: a second test sends the stored value on purpose (`fetch('/?leak=...')`) and confirms the detector catches it, so the first check is not vacuous.
- The first run failed on my test's English button label on the Spanish page; fixed.
- Full Playwright: 54 passed.
- Risk: none (tests only).

L8 (2026-12-08): "Go ahead" — T6:
- `src/lib/progress/marks.ts` (`applyProgressMarks`, `startProgressMarks`).
- `ModulePageView.astro`: a hidden "✓ Completed" per lesson, with ✓ `aria-hidden`.
- `CourseHomePage.astro`: each module's build-time total ("5 lessons") with `data-progress-*`, and a new optional prop `lessonSlugsByModule` passed by `src/pages/index.astro` and `src/pages/es/index.astro`. The module number column now spans 3 rows.
- Two UI strings per language: "Completed"/"Completada", "{total} lessons"/"{total} lecciones".
- Decision: one script instead of per-item React islands for these two pages; design.md updated.
- Checks:
  - RED: 5 tests in `tests/unit/progress-marks.test.ts` failed with the module missing. GREEN: 5 passed.
  - e2e `tests/e2e/progress-marks.spec.ts`: 6 checks (module page, lesson to module page, Spanish module page, course home, Spanish course home, no-JS totals). Two test bugs fixed: trailing whitespace in a regex, and hidden marks counted by `getByText`.
  - Full Vitest: 32 files, 163 passed. Full Playwright: 60 passed. `tsc --noEmit` exit 0. Screenshots checked.
- Risk: none. The course home and module pages are shared, but the changes are additive, the new prop is optional, and every existing course-home, module-page, and curriculum check passes.

L9 (2026-12-08): "Go with 5.1" — T7, on 23396d5:
- Build: exit 0, 90 pages (88 + the 2 dashboards). The only warning is the pre-existing "chunks larger than 500 kB" for the RAG playground's `PlaygroundError` chunk (1,092 kB), noted in Module 6's L19.
- Suites: Vitest 32 files, 163 passed; Playwright 60 passed.
- GitHub Pages build (`BASE_PATH=/becoming-an-ai-engineer`, scratch `ASTRO_OUT_DIR`): 90 pages.
- Crawl of every root-relative href/src: 1,174 internal links, 0 broken. The header links to `/becoming-an-ai-engineer/progress` and `/becoming-an-ai-engineer/es/progress`.
- Crawler validated with a probe page: it reported the missing target and the link without the base, and accepted a valid Spanish lesson link (2 broken).
- The dashboard's client-side links (island props, not static HTML): 43 per language (7 modules + 36 lessons), all base-prefixed, all resolving to built pages.
- Scratch build and crawler removed.

L10 (2026-12-08): "Push and open the PR" — pushed `feat/learner-progress-dashboard` (8 commits, 32 files, +2,009/-11) and opened PR #19 as one PR, as asked (over the ~400-line slice size; commits are the review slices).

L11 (2026-12-08): "There is a error with the deploy" (screenshot of a failed "Build with Jekyll" job).
- PR #19 merged as 666eb2b, and the Astro "Deploy to GitHub Pages" run succeeded. The failure was the legacy "pages build and deployment" run: Pages was set to deploy from a branch (main, /, `build_type: legacy`), so GitHub also ran Jekyll on the repo source on every push. Jekyll cannot read the front matter of the new `src/pages/es/progress.astro`, a lone import line, as YAML.
- The user answered "Yes, go ahead": set `build_type=workflow` with `gh api -X PUT .../pages`, and read it back.
- Re-ran Deploy run 48106802823: success, and no legacy run started. Live `/`, `/progress/`, and `/es/progress/` return 200.

L12 (2026-12-08): "Go ahead" — T8, live site with a fresh browser (Playwright script, not committed):
- English: marked What an LLM Is complete, and it persisted after reload. The module page shows ✓ on lesson 1 only, the course home shows "1 of 5 lessons completed", and the header link opens the dashboard with 1 done and "Continue: Tokens and Context Windows" pointing to the base-path URL.
- Spanish: marked Tokens complete. The Spanish module page shows ✓ on lessons 1 and 2 (progress shared across languages), the course home shows "2 de 5 lecciones completadas", and the dashboard shows 2.
- Reset with the dialog brought the dashboard to 0 and the English home to "0 of 5"; the storage key was removed.
- Network: 132 requests, all to carrizoja.github.io; none contained the storage key.
- All 8 tasks done. Next: archive the change and sync the learner-progress spec.

L13 (2026-12-08): "Yes, archive it":
- Created main spec `openspec/specs/learner-progress/spec.md` from the delta (new capability: 4 requirements, 14 scenarios, identical headings). `openspec validate --specs`: 5 passed.
- Moved the change to `openspec/changes/archive/2026-12-08-learner-progress-dashboard/`.
- Feature complete.
