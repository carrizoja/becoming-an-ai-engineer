# Tasks

## 1. Progress store and summary

- [x] 1.1 Add `src/lib/progress/store.ts` (load, mark, unmark, reset, subscribe; versioned JSON under one key; malformed or unknown-version data reads as empty; blocked storage reported as unavailable), with Vitest tests for each behaviour including blocked storage and another tab's `storage` event; verify `npm test` passes.
- [x] 1.2 Add `src/lib/progress/summary.ts` (overall and per-module completed/total from the catalog's published lessons, the first lesson not completed, unknown slugs ignored), with Vitest tests including the new-learner, partial, course-complete, and unpublished-slug cases; verify `npm test` passes.

## 2. Lesson page control

- [x] 2.1 Add the UI strings in English and Spanish, and the "Mark as complete" island on the lesson page ("Mark as complete", then "Completed ✓" with undo, announced in a live region that stays mounted, and the storage-unavailable message); add e2e checks that completion persists after a reload, carries from an English lesson to its Spanish page, and that undo clears it; verify `npm run test:e2e` and the UI-strings test pass.

## 3. Dashboard

- [x] 3.1 Add `/progress` and `/es/progress` with the dashboard island (overall bar, per-module bars in order, Continue link, course-complete message, reset with confirmation, "kept in this browser only" note, no-JavaScript message) and the header link in both languages; add e2e checks for a new learner, a partial learner, reset confirm and cancel, and the Spanish header link; verify `npm run test:e2e` passes.
- [x] 3.2 Add an e2e check that marking lessons and opening the dashboard sends no network request carrying progress data; verify it passes.

## 4. Course pages

- [x] 4.1 Show ✓ (with a text alternative) for completed lessons on module pages and completed/total per module on the course home, in both languages; add e2e checks for both; verify `npm run test:e2e` passes.

## 5. Integration

- [x] 5.1 Run the build, Vitest, and Playwright suites, and crawl the GitHub Pages base-path build for broken internal links (the dashboard pages included); verify all pass and 0 links are broken.
- [x] 5.2 After merge and deploy, on the live site in English and Spanish: mark a lesson complete, check the module page, the course home, and the dashboard, then reset; confirm each step behaves as specified.

## Workflow follow-up

- Free port 4321 before running `npm run test:e2e`, or Playwright reuses whatever server holds it.
- Archive the change with `/opsx:archive` after 5.2.
