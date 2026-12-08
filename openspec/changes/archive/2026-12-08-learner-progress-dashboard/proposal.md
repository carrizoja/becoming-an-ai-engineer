# Proposal

## Why

The course now has seven modules and dozens of lessons. A student cannot see which lessons they have finished, how far they are through a module or the course, or where to pick up again, so they have to keep track on their own. A progress dashboard shows them all of that. The site is a static GitHub Pages build with no accounts, so progress is recorded by the student and kept in their own browser.

## What Changes

- Add a **"Mark as complete"** control at the end of every lesson page, in English and Spanish. The student can also undo it ("Completed ✓ — undo").
- Add a **progress dashboard** page at `/progress` and `/es/progress`:
  - overall course progress (lessons completed out of published lessons, with a bar);
  - per-module progress, in curriculum order, each with completed/total, a bar, and a link to the module;
  - a "Continue" link to the first lesson in curriculum order that is not completed, or a "course complete" message when none is left;
  - a "Reset progress" action that asks for confirmation first.
- Show completion on the existing pages: a ✓ next to each completed lesson on module pages, and completed/total next to each module on the course home.
- Add a "My progress" / "Mi progreso" link to the site header.
- Completion is stored per lesson slug, so a lesson completed in English also shows as completed in Spanish.
- Progress never leaves the browser: no server, no analytics, no cookies.

Out of scope:
- Accounts, sign-in, and syncing progress across devices or browsers.
- Exporting or importing progress.
- Tracking time spent, visits, scroll position, or exercise completion.
- Quizzes, grades, badges, or certificates.

## Capabilities

### New Capabilities
- `learner-progress`: the student marks lessons complete, the site keeps that in the browser, and shows it on a dashboard, module pages, and the course home.

### Modified Capabilities

None. The existing course-catalog and localization requirements still hold; the new pages follow the localization rules already specified.

## Impact

- **Site:**
  - A browser-storage module for progress, with unit tests.
  - The lesson page, module page, course home, and header gain small client-side pieces.
  - New dashboard pages in both languages.
  - New UI strings in both languages.
  - New e2e checks.
- **Content:** no lesson or module content changes.
- **Dependencies:** none new.
- **Privacy:** progress is stored in `localStorage` under a single course key. It holds only lesson slugs and dates, and is never sent anywhere.
