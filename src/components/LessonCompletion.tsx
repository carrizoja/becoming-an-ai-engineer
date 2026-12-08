import { useEffect, useState } from 'react';
import {
  loadProgress,
  markComplete,
  subscribe,
  unmarkComplete,
  type ProgressState,
} from '../lib/progress/store';
import type { UiStrings } from '../lib/ui-strings';

export type LessonCompletionStrings = Pick<
  UiStrings,
  'progressLessonLabel' | 'progressMarkComplete' | 'progressCompleted' | 'progressUndo' | 'progressUnavailable'
>;

interface Props {
  /** The lesson's slug, shared by its English and Spanish pages. */
  slug: string;
  strings: LessonCompletionStrings;
}

/** "Mark as complete" at the end of a lesson. Progress stays in this browser (see lib/progress/store). */
export default function LessonCompletion({ slug, strings }: Props) {
  // Null until mounted: the static HTML cannot know what this browser has stored.
  const [state, setState] = useState<ProgressState | null>(null);

  useEffect(() => {
    setState(loadProgress());
    return subscribe(setState);
  }, []);

  const completed = state?.available === true && Object.hasOwn(state.completed, slug);

  return (
    <section
      aria-label={strings.progressLessonLabel}
      data-testid="lesson-completion"
      className="mt-12 flex min-h-12 flex-wrap items-center gap-4 rounded-md border border-line bg-surface p-4"
    >
      {/* One live region that stays mounted, so screen readers announce each change. */}
      <p
        role="status"
        className={state?.available === false ? 'text-sm text-muted' : completed ? 'font-semibold text-ink' : 'sr-only'}
      >
        {state?.available === false ? strings.progressUnavailable : completed ? strings.progressCompleted : ''}
      </p>
      {state?.available === false ? null : completed ? (
        <button
          type="button"
          onClick={() => setState(unmarkComplete(slug))}
          className="rounded-md border border-line px-4 py-2 text-ink"
        >
          {strings.progressUndo}
        </button>
      ) : (
        <button
          type="button"
          disabled={state === null}
          onClick={() => setState(markComplete(slug))}
          className="rounded-md bg-accent px-4 py-2 font-semibold text-canvas disabled:opacity-50"
        >
          {strings.progressMarkComplete}
        </button>
      )}
    </section>
  );
}
