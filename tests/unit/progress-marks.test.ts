import { act } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { applyProgressMarks, startProgressMarks } from '../../src/lib/progress/marks';
import { PROGRESS_STORAGE_KEY, markComplete } from '../../src/lib/progress/store';

const DATE = '2026-12-08T10:00:00.000Z';

function page(): HTMLElement {
  const root = document.createElement('div');
  root.innerHTML = `
    <ol>
      <li><a href="/lessons/a">a</a><p data-progress-lesson="a" hidden>✓ Completed</p></li>
      <li><a href="/lessons/b">b</a><p data-progress-lesson="b" hidden>✓ Completed</p></li>
    </ol>
    <p data-progress-module data-progress-lessons="a b c" data-progress-template="{completed} of {total} lessons completed">3 lessons</p>
    <p data-progress-module data-progress-lessons="d" data-progress-template="{completed} de {total} lecciones completadas">1 lecciones</p>
  `;
  document.body.append(root);
  return root;
}

function lessonMark(root: HTMLElement, slug: string): HTMLElement {
  return root.querySelector(`[data-progress-lesson="${slug}"]`) as HTMLElement;
}

function moduleCounts(root: HTMLElement): string[] {
  return [...root.querySelectorAll('[data-progress-module]')].map((el) => el.textContent ?? '');
}

describe('progress marks on course pages', () => {
  let root: HTMLElement;

  beforeEach(() => {
    localStorage.clear();
    root = page();
  });

  afterEach(() => {
    root.remove();
    vi.restoreAllMocks();
  });

  it('shows the mark only on completed lessons', () => {
    applyProgressMarks(root, { available: true, completed: { a: DATE } });

    expect(lessonMark(root, 'a').hidden).toBe(false);
    expect(lessonMark(root, 'b').hidden).toBe(true);
  });

  it('replaces each module total with completed and total, ignoring unknown slugs', () => {
    applyProgressMarks(root, { available: true, completed: { a: DATE, c: DATE, removed: DATE } });

    expect(moduleCounts(root)).toEqual(['2 of 3 lessons completed', '0 de 1 lecciones completadas']);
  });

  it('hides a mark again when its lesson is no longer completed', () => {
    applyProgressMarks(root, { available: true, completed: { a: DATE } });
    applyProgressMarks(root, { available: true, completed: {} });

    expect(lessonMark(root, 'a').hidden).toBe(true);
    expect(moduleCounts(root)[0]).toBe('0 of 3 lessons completed');
  });

  it('leaves the page as built when storage is unavailable', () => {
    applyProgressMarks(root, { available: false });

    expect(lessonMark(root, 'a').hidden).toBe(true);
    expect(moduleCounts(root)).toEqual(['3 lessons', '1 lecciones']);
  });

  it('reads stored progress on start and follows later changes', () => {
    markComplete('b');
    const stop = startProgressMarks(root);

    expect(lessonMark(root, 'b').hidden).toBe(false);
    expect(moduleCounts(root)[0]).toBe('1 of 3 lessons completed');

    const value = JSON.stringify({ version: 1, completed: { a: DATE, b: DATE } });
    localStorage.setItem(PROGRESS_STORAGE_KEY, value);
    act(() => {
      window.dispatchEvent(new StorageEvent('storage', { key: PROGRESS_STORAGE_KEY, newValue: value }));
    });
    expect(lessonMark(root, 'a').hidden).toBe(false);
    expect(moduleCounts(root)[0]).toBe('2 of 3 lessons completed');

    stop();
    markComplete('c');
    expect(moduleCounts(root)[0]).toBe('2 of 3 lessons completed');
  });
});
