import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import LessonCompletion from '../../src/components/LessonCompletion';
import { PROGRESS_STORAGE_KEY, loadProgress, markComplete } from '../../src/lib/progress/store';
import { getUiStrings } from '../../src/lib/ui-strings';

const en = getUiStrings('en');
const es = getUiStrings('es');

function renderControl(slug = 'what-is-an-llm', strings = en) {
  return render(<LessonCompletion slug={slug} strings={strings} />);
}

describe('LessonCompletion', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('offers "Mark as complete" on a lesson that is not completed', () => {
    renderControl();

    expect(screen.getByRole('button', { name: en.progressMarkComplete })).toBeEnabled();
    expect(screen.queryByText(en.progressCompleted)).not.toBeInTheDocument();
  });

  it('records the lesson and shows it as completed with an undo option', () => {
    renderControl();

    fireEvent.click(screen.getByRole('button', { name: en.progressMarkComplete }));

    expect(screen.getByRole('status')).toHaveTextContent(en.progressCompleted);
    expect(screen.getByRole('button', { name: en.progressUndo })).toBeEnabled();
    expect(screen.queryByRole('button', { name: en.progressMarkComplete })).not.toBeInTheDocument();
    const state = loadProgress();
    expect(state.available && Object.keys(state.completed)).toEqual(['what-is-an-llm']);
  });

  it('announces the change in a live region that was already on the page', () => {
    renderControl();
    const status = screen.getByRole('status');
    expect(status).toBeEmptyDOMElement();

    fireEvent.click(screen.getByRole('button', { name: en.progressMarkComplete }));

    expect(screen.getByRole('status')).toBe(status);
    expect(status).toHaveTextContent(en.progressCompleted);
  });

  it('undoes the completion and offers "Mark as complete" again', () => {
    markComplete('what-is-an-llm');
    renderControl();

    fireEvent.click(screen.getByRole('button', { name: en.progressUndo }));

    expect(screen.getByRole('button', { name: en.progressMarkComplete })).toBeEnabled();
    expect(localStorage.getItem(PROGRESS_STORAGE_KEY)).toBeNull();
  });

  it('shows a lesson completed in the other language as completed, in Spanish', () => {
    markComplete('what-is-an-llm');
    renderControl('what-is-an-llm', es);

    expect(screen.getByRole('status')).toHaveTextContent(es.progressCompleted);
    expect(screen.getByRole('button', { name: es.progressUndo })).toBeInTheDocument();
  });

  it('follows a change made in another tab', () => {
    renderControl();
    const value = JSON.stringify({ version: 1, completed: { 'what-is-an-llm': '2026-12-08T10:00:00.000Z' } });
    localStorage.setItem(PROGRESS_STORAGE_KEY, value);

    act(() => {
      window.dispatchEvent(new StorageEvent('storage', { key: PROGRESS_STORAGE_KEY, newValue: value }));
    });

    expect(screen.getByRole('status')).toHaveTextContent(en.progressCompleted);
  });

  it('says progress cannot be saved when the browser blocks storage, and offers no button', () => {
    vi.spyOn(window, 'localStorage', 'get').mockImplementation(() => {
      throw new DOMException('The operation is insecure.', 'SecurityError');
    });

    renderControl();

    expect(screen.getByText(en.progressUnavailable)).toBeInTheDocument();
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('says progress cannot be saved when a save fails', () => {
    renderControl();
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('Quota exceeded', 'QuotaExceededError');
    });

    fireEvent.click(screen.getByRole('button', { name: en.progressMarkComplete }));

    expect(screen.getByText(en.progressUnavailable)).toBeInTheDocument();
  });

  it('labels the control as lesson progress', () => {
    renderControl('what-is-an-llm', es);

    expect(screen.getByRole('region', { name: es.progressLessonLabel })).toBeInTheDocument();
  });
});
