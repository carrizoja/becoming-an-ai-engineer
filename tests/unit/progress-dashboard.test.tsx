import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import ProgressDashboard, { type DashboardModule } from '../../src/components/ProgressDashboard';
import { getProgressPath } from '../../src/lib/catalog';
import { fillTemplate } from '../../src/lib/progress/format';
import { PROGRESS_STORAGE_KEY, loadProgress, markComplete } from '../../src/lib/progress/store';
import { getUiStrings } from '../../src/lib/ui-strings';

const en = getUiStrings('en');
const es = getUiStrings('es');

const MODULES: DashboardModule[] = [
  {
    slug: 'foundations',
    number: 0,
    title: 'Foundations',
    href: '/modules/foundations',
    lessons: [
      { slug: 'what-is-an-llm', order: 1, title: 'What an LLM Is', href: '/lessons/what-is-an-llm' },
      { slug: 'tokens', order: 2, title: 'Tokens', href: '/lessons/tokens' },
    ],
  },
  {
    slug: 'prompt-engineering',
    number: 1,
    title: 'Prompt Engineering',
    href: '/modules/prompt-engineering',
    lessons: [{ slug: 'prompt-anatomy', order: 1, title: 'Prompt Anatomy', href: '/lessons/prompt-anatomy' }],
  },
];

function renderDashboard(strings = en) {
  return render(<ProgressDashboard modules={MODULES} strings={strings} modulePrefix={strings.modulePrefix} />);
}

describe('fillTemplate', () => {
  it('replaces every named placeholder and leaves other text alone', () => {
    expect(fillTemplate('{completed} of {total} lessons', { completed: 2, total: 5 })).toBe('2 of 5 lessons');
    expect(fillTemplate('{a} and {a}', { a: 1 })).toBe('1 and 1');
    expect(fillTemplate('no placeholders', { a: 1 })).toBe('no placeholders');
  });
});

describe('getProgressPath', () => {
  it('points to the dashboard in each language, under the base path', () => {
    expect(getProgressPath('en')).toBe('/progress');
    expect(getProgressPath('es')).toBe('/es/progress');
  });
});

describe('ProgressDashboard', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('shows a new learner 0 completed and continues at the first lesson of the course', () => {
    renderDashboard();

    const overall = screen.getByRole('region', { name: en.progressOverallLabel });
    expect(overall).toHaveTextContent('0 of 3 lessons completed');
    expect(within(overall).getByRole('progressbar')).toHaveAttribute('value', '0');
    expect(within(overall).getByRole('progressbar')).toHaveAttribute('max', '3');
    const next = screen.getByRole('link', { name: `${en.progressContinue}: What an LLM Is` });
    expect(next).toHaveAttribute('href', '/lessons/what-is-an-llm');
  });

  it('lists each module in order with its completed and total counts and a link', () => {
    markComplete('what-is-an-llm');
    renderDashboard();

    const items = within(screen.getByRole('list', { name: en.progressModulesHeading })).getAllByRole('listitem');
    expect(items).toHaveLength(2);
    expect(within(items[0]).getByRole('link', { name: 'Module 0: Foundations' })).toHaveAttribute(
      'href',
      '/modules/foundations'
    );
    expect(items[0]).toHaveTextContent('1 of 2');
    expect(within(items[0]).getByRole('progressbar')).toHaveAttribute('value', '1');
    expect(items[1]).toHaveTextContent('0 of 1');
    expect(screen.getByRole('region', { name: en.progressOverallLabel })).toHaveTextContent('1 of 3 lessons completed');
    expect(screen.getByRole('link', { name: `${en.progressContinue}: Tokens` })).toHaveAttribute('href', '/lessons/tokens');
  });

  it('shows the course as complete with no Continue link', () => {
    markComplete('what-is-an-llm');
    markComplete('tokens');
    markComplete('prompt-anatomy');
    renderDashboard();

    expect(screen.getByText(en.progressCourseComplete)).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: new RegExp(`^${en.progressContinue}`) })).not.toBeInTheDocument();
  });

  it('ignores stored lessons that are not in the curriculum', () => {
    markComplete('a-removed-lesson');
    renderDashboard();

    expect(screen.getByRole('region', { name: en.progressOverallLabel })).toHaveTextContent('0 of 3 lessons completed');
  });

  it('resets every lesson after the learner confirms', () => {
    markComplete('what-is-an-llm');
    renderDashboard();

    fireEvent.click(screen.getByRole('button', { name: en.progressReset }));
    const dialog = screen.getByRole('dialog', { name: en.progressResetConfirmTitle });
    fireEvent.click(within(dialog).getByRole('button', { name: en.progressResetConfirm }));

    expect(screen.getByRole('region', { name: en.progressOverallLabel })).toHaveTextContent('0 of 3 lessons completed');
    expect(localStorage.getItem(PROGRESS_STORAGE_KEY)).toBeNull();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('changes nothing when the learner cancels the reset', () => {
    markComplete('what-is-an-llm');
    renderDashboard();

    fireEvent.click(screen.getByRole('button', { name: en.progressReset }));
    fireEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: en.progressResetCancel }));

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    const state = loadProgress();
    expect(state.available && Object.keys(state.completed)).toEqual(['what-is-an-llm']);
    expect(screen.getByRole('region', { name: en.progressOverallLabel })).toHaveTextContent('1 of 3 lessons completed');
  });

  it('says progress is kept in this browser only', () => {
    renderDashboard();

    expect(screen.getByText(en.progressBrowserOnlyNote)).toBeInTheDocument();
  });

  it('says progress cannot be saved when the browser blocks storage, with no reset button', () => {
    vi.spyOn(window, 'localStorage', 'get').mockImplementation(() => {
      throw new DOMException('The operation is insecure.', 'SecurityError');
    });

    renderDashboard();

    expect(screen.getByText(en.progressUnavailable)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: en.progressReset })).not.toBeInTheDocument();
  });

  it('updates when a lesson is completed in another tab', () => {
    renderDashboard();
    const value = JSON.stringify({ version: 1, completed: { tokens: '2026-12-08T10:00:00.000Z' } });
    localStorage.setItem(PROGRESS_STORAGE_KEY, value);

    act(() => {
      window.dispatchEvent(new StorageEvent('storage', { key: PROGRESS_STORAGE_KEY, newValue: value }));
    });

    expect(screen.getByRole('region', { name: en.progressOverallLabel })).toHaveTextContent('1 of 3 lessons completed');
  });

  it('uses the Spanish strings', () => {
    markComplete('what-is-an-llm');
    renderDashboard(es);

    expect(screen.getByRole('region', { name: es.progressOverallLabel })).toHaveTextContent('1 de 3 lecciones completadas');
    expect(screen.getByRole('link', { name: 'Módulo 0: Foundations' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: `${es.progressContinue}: Tokens` })).toBeInTheDocument();
  });
});
