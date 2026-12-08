import type { CompletedLessons } from './store';

// Turns the stored completions into the numbers the dashboard and course pages show.
// Totals always come from the published curriculum passed in, never from storage, so a
// stored slug for a lesson that was removed or unpublished is simply not counted.

export interface ProgressLesson {
  readonly slug: string;
  readonly order: number;
}

/** A published module and its published lessons, as the build knows them. */
export interface ProgressModule {
  readonly slug: string;
  readonly number: number;
  readonly lessons: readonly ProgressLesson[];
}

export interface ModuleProgress {
  readonly slug: string;
  readonly number: number;
  readonly completed: number;
  readonly total: number;
}

export interface ProgressSummary {
  readonly completed: number;
  readonly total: number;
  /** True only when there is at least one lesson and every lesson is completed. */
  readonly courseComplete: boolean;
  /** The first lesson in curriculum order that is not completed, or null if none is left. */
  readonly next: { readonly moduleSlug: string; readonly lessonSlug: string } | null;
  /** In curriculum order. */
  readonly modules: readonly ModuleProgress[];
}

export function summarizeProgress(
  modules: readonly ProgressModule[],
  completedLessons: CompletedLessons
): ProgressSummary {
  const isCompleted = (slug: string) => Object.hasOwn(completedLessons, slug);
  const ordered = [...modules].sort((a, b) => a.number - b.number);

  let next: ProgressSummary['next'] = null;
  const moduleProgress = ordered.map((module) => {
    const lessons = [...module.lessons].sort((a, b) => a.order - b.order);
    const firstOpen = lessons.find((lesson) => !isCompleted(lesson.slug));
    if (next === null && firstOpen) next = { moduleSlug: module.slug, lessonSlug: firstOpen.slug };
    return {
      slug: module.slug,
      number: module.number,
      completed: lessons.filter((lesson) => isCompleted(lesson.slug)).length,
      total: lessons.length,
    };
  });

  const completed = moduleProgress.reduce((sum, module) => sum + module.completed, 0);
  const total = moduleProgress.reduce((sum, module) => sum + module.total, 0);
  return { completed, total, courseComplete: total > 0 && completed === total, next, modules: moduleProgress };
}
