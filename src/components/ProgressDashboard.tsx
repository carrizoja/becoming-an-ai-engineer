import { useEffect, useId, useRef, useState } from 'react';
import { fillTemplate } from '../lib/progress/format';
import { loadProgress, resetProgress, subscribe, type ProgressState } from '../lib/progress/store';
import { summarizeProgress } from '../lib/progress/summary';
import type { UiStrings } from '../lib/ui-strings';

export interface DashboardLesson {
  slug: string;
  order: number;
  title: string;
  href: string;
}

/** A published module and its published lessons, in the page's language, as the build knows them. */
export interface DashboardModule {
  slug: string;
  number: number;
  title: string;
  href: string;
  lessons: DashboardLesson[];
}

export type ProgressDashboardStrings = Pick<
  UiStrings,
  | 'progressBrowserOnlyNote'
  | 'progressUnavailable'
  | 'progressOverallLabel'
  | 'progressLessonsCount'
  | 'progressModuleCount'
  | 'progressContinue'
  | 'progressCourseComplete'
  | 'progressModulesHeading'
  | 'progressReset'
  | 'progressResetConfirmTitle'
  | 'progressResetConfirmBody'
  | 'progressResetConfirm'
  | 'progressResetCancel'
>;

interface Props {
  modules: DashboardModule[];
  strings: ProgressDashboardStrings;
  /** "Module" or "Módulo", as the rest of the site writes it. */
  modulePrefix: string;
}

/**
 * The learner's progress dashboard. The build passes the curriculum (titles, links, totals);
 * this browser's stored progress fills in what is completed. Nothing is sent anywhere.
 */
export default function ProgressDashboard({ modules, strings, modulePrefix }: Props) {
  // Null until mounted: the static HTML cannot know what this browser has stored.
  const [state, setState] = useState<ProgressState | null>(null);
  const [confirming, setConfirming] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const resetButtonRef = useRef<HTMLButtonElement>(null);
  const titleId = useId();
  const overallId = useId();
  const modulesId = useId();

  useEffect(() => {
    setState(loadProgress());
    return subscribe(setState);
  }, []);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!confirming || !dialog || dialog.open) return;
    if (typeof dialog.showModal === 'function') dialog.showModal();
    else dialog.setAttribute('open', '');
  }, [confirming]);

  // Return focus to "Reset progress" once the dialog has left the page. Focusing before it is
  // removed does not stick: removing an open modal dialog moves focus again.
  const wasConfirming = useRef(false);
  useEffect(() => {
    if (wasConfirming.current && !confirming) resetButtonRef.current?.focus();
    wasConfirming.current = confirming;
  }, [confirming]);

  const closeDialog = () => setConfirming(false);

  const completed = state?.available === true ? state.completed : {};
  const summary = summarizeProgress(modules, completed);
  const known = state !== null;
  const nextLesson = summary.next
    ? modules
        .find((module) => module.slug === summary.next?.moduleSlug)
        ?.lessons.find((lesson) => lesson.slug === summary.next?.lessonSlug)
    : undefined;

  return (
    <div data-testid="progress-dashboard" className="space-y-10">
      <p className="max-w-2xl text-sm text-muted">{strings.progressBrowserOnlyNote}</p>

      {state?.available === false && (
        <p role="status" className="rounded-md border border-line bg-surface p-4 text-sm text-ink">
          {strings.progressUnavailable}
        </p>
      )}

      <section aria-labelledby={overallId} className="rounded-md border border-line bg-surface p-6">
        <h2 id={overallId} className="font-display text-xl font-semibold text-ink">
          {strings.progressOverallLabel}
        </h2>
        <p className="mt-2 text-ink" aria-live="polite">
          {known
            ? fillTemplate(strings.progressLessonsCount, { completed: summary.completed, total: summary.total })
            : fillTemplate(strings.progressLessonsCount, { completed: '–', total: summary.total })}
        </p>
        <progress
          className="mt-3 block h-3 w-full appearance-none overflow-hidden rounded-full bg-line [&::-webkit-progress-bar]:bg-line [&::-webkit-progress-value]:bg-accent [&::-moz-progress-bar]:bg-accent"
          value={known ? summary.completed : undefined}
          max={summary.total}
          aria-labelledby={overallId}
        />
        {known && summary.courseComplete && (
          <p className="mt-4 font-semibold text-ink">{strings.progressCourseComplete}</p>
        )}
        {known && nextLesson && (
          <a
            href={nextLesson.href}
            className="mt-4 inline-flex rounded-md bg-accent px-4 py-2 font-semibold text-canvas"
          >
            {strings.progressContinue}: {nextLesson.title}
          </a>
        )}
      </section>

      <section aria-labelledby={modulesId}>
        <h2 id={modulesId} className="font-display text-xl font-semibold text-ink">
          {strings.progressModulesHeading}
        </h2>
        <ol aria-labelledby={modulesId} className="mt-4 space-y-4">
          {summary.modules.map((moduleProgress) => {
            const module = modules.find((candidate) => candidate.slug === moduleProgress.slug);
            if (!module) return null;
            const label = `${modulePrefix} ${module.number}: ${module.title}`;
            return (
              <li key={module.slug} className="rounded-md border border-line p-4">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <a href={module.href} className="font-semibold text-ink underline decoration-line underline-offset-4">
                    {label}
                  </a>
                  <span className="text-sm text-muted">
                    {fillTemplate(strings.progressModuleCount, {
                      completed: known ? moduleProgress.completed : '–',
                      total: moduleProgress.total,
                    })}
                  </span>
                </div>
                <progress
                  className="mt-2 block h-2 w-full appearance-none overflow-hidden rounded-full bg-line [&::-webkit-progress-bar]:bg-line [&::-webkit-progress-value]:bg-accent [&::-moz-progress-bar]:bg-accent"
                  value={known ? moduleProgress.completed : undefined}
                  max={moduleProgress.total}
                  aria-label={label}
                />
              </li>
            );
          })}
        </ol>
      </section>

      {state?.available === true && (
        <div>
          <button
            ref={resetButtonRef}
            type="button"
            onClick={() => setConfirming(true)}
            className="rounded-md border border-line px-4 py-2 text-ink"
          >
            {strings.progressReset}
          </button>
        </div>
      )}

      {confirming && (
        <dialog
          ref={dialogRef}
          aria-labelledby={titleId}
          onCancel={(event) => {
            // Escape: close through React state so the dialog leaves the DOM.
            event.preventDefault();
            closeDialog();
          }}
          className="m-auto max-w-md rounded-md border border-line bg-canvas p-6 text-ink backdrop:bg-ink/40"
        >
          <h2 id={titleId} className="font-display text-xl font-semibold">
            {strings.progressResetConfirmTitle}
          </h2>
          <p className="mt-2 max-w-md text-sm text-muted">{strings.progressResetConfirmBody}</p>
          <div className="mt-6 flex gap-3">
            <button
              type="button"
              onClick={() => {
                setState(resetProgress());
                closeDialog();
              }}
              className="rounded-md bg-accent px-4 py-2 font-semibold text-canvas"
            >
              {strings.progressResetConfirm}
            </button>
            <button type="button" onClick={closeDialog} className="rounded-md border border-line px-4 py-2 text-ink">
              {strings.progressResetCancel}
            </button>
          </div>
        </dialog>
      )}
    </div>
  );
}
