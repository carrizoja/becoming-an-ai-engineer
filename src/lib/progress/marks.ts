import { fillTemplate } from './format';
import { loadProgress, subscribe, type ProgressState } from './store';

// Fills in completion on pages the build renders without it (module pages, course home).
// The markup carries everything; this only reads this browser's progress:
//   <p data-progress-lesson="slug" hidden>✓ Completed</p>
//     shown while the lesson is completed;
//   <p data-progress-module data-progress-lessons="slug slug" data-progress-template="{completed} of {total} …">5 lessons</p>
//     the build's total, replaced by the template once progress is known.
// When storage is unavailable, the page stays as built.

export function applyProgressMarks(root: ParentNode, state: ProgressState): void {
  if (!state.available) return;
  const isCompleted = (slug: string) => Object.hasOwn(state.completed, slug);

  for (const mark of root.querySelectorAll<HTMLElement>('[data-progress-lesson]')) {
    mark.hidden = !isCompleted(mark.dataset.progressLesson ?? '');
  }

  for (const counter of root.querySelectorAll<HTMLElement>('[data-progress-module]')) {
    const slugs = (counter.dataset.progressLessons ?? '').split(/\s+/).filter(Boolean);
    const template = counter.dataset.progressTemplate;
    if (!template) continue;
    counter.textContent = fillTemplate(template, {
      completed: slugs.filter(isCompleted).length,
      total: slugs.length,
    });
  }
}

/** Applies the stored progress now and after every change. Returns the function that stops it. */
export function startProgressMarks(root: ParentNode = document): () => void {
  applyProgressMarks(root, loadProgress());
  return subscribe((state) => applyProgressMarks(root, state));
}
