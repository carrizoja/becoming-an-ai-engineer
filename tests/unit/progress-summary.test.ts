import { describe, expect, it } from 'vitest';
import { summarizeProgress, type ProgressModule } from '../../src/lib/progress/summary';

const DATE = '2026-12-08T10:00:00.000Z';

// Deliberately out of order: the summary must follow module number and lesson order.
const MODULES: ProgressModule[] = [
  {
    slug: 'prompt-engineering',
    number: 1,
    lessons: [
      { slug: 'few-shot-prompting', order: 2 },
      { slug: 'what-is-a-prompt', order: 1 },
    ],
  },
  {
    slug: 'foundations',
    number: 0,
    lessons: [
      { slug: 'what-is-an-llm', order: 1 },
      { slug: 'tokens-and-context', order: 2 },
      { slug: 'provider-agnostic-api', order: 3 },
    ],
  },
];

function completed(...slugs: string[]): Record<string, string> {
  return Object.fromEntries(slugs.map((slug) => [slug, DATE]));
}

describe('summarizeProgress', () => {
  it('shows a new learner 0 completed and continues at the first lesson of the course', () => {
    expect(summarizeProgress(MODULES, {})).toEqual({
      completed: 0,
      total: 5,
      courseComplete: false,
      next: { moduleSlug: 'foundations', lessonSlug: 'what-is-an-llm' },
      modules: [
        { slug: 'foundations', number: 0, completed: 0, total: 3 },
        { slug: 'prompt-engineering', number: 1, completed: 0, total: 2 },
      ],
    });
  });

  it('counts a partial learner per module and continues at the first lesson not completed', () => {
    const summary = summarizeProgress(MODULES, completed('what-is-an-llm', 'provider-agnostic-api', 'what-is-a-prompt'));

    expect(summary.completed).toBe(3);
    expect(summary.total).toBe(5);
    expect(summary.courseComplete).toBe(false);
    expect(summary.modules).toEqual([
      { slug: 'foundations', number: 0, completed: 2, total: 3 },
      { slug: 'prompt-engineering', number: 1, completed: 1, total: 2 },
    ]);
    // The gap in Module 0 comes before anything in Module 1.
    expect(summary.next).toEqual({ moduleSlug: 'foundations', lessonSlug: 'tokens-and-context' });
  });

  it('continues in the next module when the earlier ones are complete', () => {
    const summary = summarizeProgress(
      MODULES,
      completed('what-is-an-llm', 'tokens-and-context', 'provider-agnostic-api')
    );

    expect(summary.next).toEqual({ moduleSlug: 'prompt-engineering', lessonSlug: 'what-is-a-prompt' });
  });

  it('marks the course complete with no next lesson when every lesson is completed', () => {
    const summary = summarizeProgress(
      MODULES,
      completed('what-is-an-llm', 'tokens-and-context', 'provider-agnostic-api', 'what-is-a-prompt', 'few-shot-prompting')
    );

    expect(summary.completed).toBe(5);
    expect(summary.courseComplete).toBe(true);
    expect(summary.next).toBeNull();
  });

  it('ignores stored lessons that are no longer published', () => {
    const summary = summarizeProgress(MODULES, completed('what-is-an-llm', 'a-removed-lesson', 'another-one'));

    expect(summary.completed).toBe(1);
    expect(summary.total).toBe(5);
    expect(summary.modules[0]).toEqual({ slug: 'foundations', number: 0, completed: 1, total: 3 });
  });

  it('treats a course with no lessons as not complete, with nowhere to continue', () => {
    expect(summarizeProgress([], completed('what-is-an-llm'))).toEqual({
      completed: 0,
      total: 0,
      courseComplete: false,
      next: null,
      modules: [],
    });
  });

  it('does not reorder the caller’s arrays', () => {
    const before = JSON.stringify(MODULES);

    summarizeProgress(MODULES, {});

    expect(JSON.stringify(MODULES)).toBe(before);
  });
});
