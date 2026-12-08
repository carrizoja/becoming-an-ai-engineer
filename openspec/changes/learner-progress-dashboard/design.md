# Design

## Context

- The site is Astro with `output: 'static'`, deployed to GitHub Pages under a base path, with React islands available (`@astrojs/react`).
- English pages have no URL prefix and Spanish pages live under `/es/`. UI strings live in `src/lib/ui-strings.ts`, and a test checks that both languages define every key.
- `src/lib/catalog.ts` builds the ordered list of published modules and lessons (`CatalogModule`, `CatalogLesson`), and `parseEntryId` splits a content entry id into its locale and slug. Lesson slugs are the same in both languages.
- Nothing tracks progress today. The only browser storage is the playground's API key in `sessionStorage` (`src/lib/playground/key-store.ts`), which deliberately avoids `localStorage` because keys are secrets.

## Goals / Non-Goals

**Goals:**
- A student sees what they have finished and where to continue, on any page where that helps, in both languages.
- Progress never leaves the browser, and the site works exactly as today when storage is blocked or JavaScript is off.
- The pages stay static: the curriculum (modules, lessons, totals) is rendered at build time, and only the completion state is filled in by the browser.

**Non-Goals:**
- Cross-device sync, accounts, export, or import.
- Tracking anything the student did not explicitly mark.

## Decisions

### One storage module, `localStorage`, versioned
`src/lib/progress/store.ts` owns the storage. It writes one key, `ai-engineer-course:progress`, holding JSON of the form `{ "version": 1, "completed": { "<lesson-slug>": "<ISO date>" } }`, and exports small functions: `loadProgress`, `markComplete`, `unmarkComplete`, `resetProgress`, and `subscribe`. `subscribe` is fed by a custom event in the same tab and the `storage` event from other tabs, so every counter on the page updates together.

The module rejects malformed or unknown-version data and treats it as empty rather than throwing. If storage is blocked, it reports "unavailable", and nothing is kept in memory, because pretending to save would mislead the student.

`localStorage` is right here, unlike for API keys: progress is not secret and must survive closing the tab.

*Alternative considered:* a cookie. Rejected, because cookies are sent to the server on every request, and the spec says progress never leaves the browser.

### Slugs, not entry ids, identify lessons
Completion is keyed by lesson slug (the entry id without its locale), so English and Spanish share it. Totals always come from the build-time catalog, so a stored slug that is no longer published is ignored in counts and never shown.

### Pure functions for the numbers, islands for the display
`src/lib/progress/summary.ts` computes, from the catalog's ordered modules and the stored slugs, the overall and per-module completed/total counts and the first lesson not completed. It is pure and unit-tested.

The display pieces:
- **React islands** (`client:load`) for the parts with their own state: the lesson "Mark as complete" control and the dashboard body.
- **One small script** (`src/lib/progress/marks.ts`) for the module-page check marks and the course-home counts. The build renders the marks hidden and each module's total ("5 lessons") with `data-progress-*` attributes; the script shows the marks and replaces the totals with "2 of 5 lessons completed". It replaces what were going to be islands, one per lesson or module, which would only have shown a ✓ or a number.

Each island receives only what the build already knows (slugs, titles, URLs, localized strings) as props. Without JavaScript, the pages show the curriculum with no completion state, and the dashboard says that progress needs JavaScript.

*Alternative considered:* plain `<script>` tags. Rejected, because the dashboard has enough state (reset confirmation, live updates) that React keeps it simpler, and React is already in the build.

### The dashboard pages
`src/pages/progress.astro` and `src/pages/es/progress.astro` render the module list from the catalog at build time and mount the dashboard island. They follow the existing localization rules: the language switcher maps between them, and the header link points to the current language's page.

"Reset progress" uses a native `<dialog>` to confirm, and cancelling changes nothing.

### Accessibility
- The control has two states rather than an `aria-pressed` toggle: "Mark as complete", then "Completed ✓" with an "Undo" button. One `role="status"` region stays mounted, so screen readers announce each change and the storage-unavailable message.
- Progress bars are `<progress>` elements with a text label ("12 of 30 lessons").
- The ✓ marks have text alternatives, so screen readers announce the completed state.

## Risks / Trade-offs

- [A student loses progress when clearing site data or switching browsers] → the dashboard states that progress is kept in this browser only.
- [Content shifts when the islands fill in counts after load] → the counters reserve their space at build time with the totals already rendered, and only the completed number changes.
- [A lesson slug is renamed and its completion is lost] → it is accepted. Slugs have been stable since Module 0, and the store ignores unknown slugs rather than failing.
- [The storage format needs to change later] → the stored data carries `version`. An unknown version is treated as empty, and the change that introduces a new version migrates the old one.

## Migration Plan

None. The feature is additive; reverting the change removes it, and the leftover `localStorage` key is harmless.
