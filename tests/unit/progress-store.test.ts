import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  PROGRESS_STORAGE_KEY,
  loadProgress,
  markComplete,
  resetProgress,
  subscribe,
  unmarkComplete,
} from '../../src/lib/progress/store';

const NOW = new Date('2026-12-08T10:00:00.000Z');

function stored(): unknown {
  const raw = localStorage.getItem(PROGRESS_STORAGE_KEY);
  return raw === null ? null : JSON.parse(raw);
}

function blockStorage() {
  return vi.spyOn(window, 'localStorage', 'get').mockImplementation(() => {
    throw new DOMException('The operation is insecure.', 'SecurityError');
  });
}

describe('progress store', () => {
  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('starts empty for a new learner', () => {
    expect(loadProgress()).toEqual({ available: true, completed: {} });
  });

  it('records a completed lesson with its date under one versioned key', () => {
    const state = markComplete('tracing-an-agent', NOW);

    expect(state).toEqual({ available: true, completed: { 'tracing-an-agent': NOW.toISOString() } });
    expect(stored()).toEqual({ version: 1, completed: { 'tracing-an-agent': NOW.toISOString() } });
    expect(loadProgress()).toEqual(state);
  });

  it('keeps progress in localStorage, not sessionStorage', () => {
    markComplete('tracing-an-agent', NOW);

    expect(sessionStorage.length).toBe(0);
    expect(Object.keys(localStorage)).toEqual([PROGRESS_STORAGE_KEY]);
  });

  it('keeps the first completion date when a lesson is marked twice', () => {
    markComplete('caching', NOW);
    const state = markComplete('caching', new Date('2026-12-09T10:00:00.000Z'));

    expect(state.available && state.completed.caching).toBe(NOW.toISOString());
  });

  it('undoes a completion without touching other lessons', () => {
    markComplete('caching', NOW);
    markComplete('latency-and-cost', NOW);

    const state = unmarkComplete('caching');

    expect(state).toEqual({ available: true, completed: { 'latency-and-cost': NOW.toISOString() } });
    expect(loadProgress()).toEqual(state);
  });

  it('resets every lesson', () => {
    markComplete('caching', NOW);
    markComplete('latency-and-cost', NOW);

    expect(resetProgress()).toEqual({ available: true, completed: {} });
    expect(loadProgress()).toEqual({ available: true, completed: {} });
    expect(localStorage.getItem(PROGRESS_STORAGE_KEY)).toBeNull();
  });

  it('rejects an empty slug', () => {
    expect(() => markComplete('', NOW)).toThrow();
  });

  it.each([
    ['not JSON', '{oops'],
    ['an unknown version', JSON.stringify({ version: 2, completed: { caching: NOW.toISOString() } })],
    ['no version', JSON.stringify({ completed: { caching: NOW.toISOString() } })],
    ['completed that is not an object', JSON.stringify({ version: 1, completed: ['caching'] })],
    ['a date that is not a string', JSON.stringify({ version: 1, completed: { caching: 42 } })],
    ['a JSON value that is not an object', 'null'],
  ])('reads %s as empty progress instead of failing', (_name, raw) => {
    localStorage.setItem(PROGRESS_STORAGE_KEY, raw);

    expect(loadProgress()).toEqual({ available: true, completed: {} });
  });

  it('replaces unreadable data with valid data on the next write', () => {
    localStorage.setItem(PROGRESS_STORAGE_KEY, '{oops');

    markComplete('caching', NOW);

    expect(stored()).toEqual({ version: 1, completed: { caching: NOW.toISOString() } });
  });

  it('reports storage as unavailable when the browser blocks it, without throwing', () => {
    blockStorage();

    expect(loadProgress()).toEqual({ available: false });
    expect(markComplete('caching', NOW)).toEqual({ available: false });
    expect(unmarkComplete('caching')).toEqual({ available: false });
    expect(resetProgress()).toEqual({ available: false });
  });

  it('reports storage as unavailable when a write fails, and keeps nothing in memory', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('Quota exceeded', 'QuotaExceededError');
    });

    expect(markComplete('caching', NOW)).toEqual({ available: false });

    vi.restoreAllMocks();
    expect(loadProgress()).toEqual({ available: true, completed: {} });
  });

  it('notifies subscribers in the same tab after each change', () => {
    const listener = vi.fn();
    const unsubscribe = subscribe(listener);

    markComplete('caching', NOW);
    unmarkComplete('caching');
    resetProgress();

    expect(listener.mock.calls.map(([state]) => state)).toEqual([
      { available: true, completed: { caching: NOW.toISOString() } },
      { available: true, completed: {} },
      { available: true, completed: {} },
    ]);

    unsubscribe();
    markComplete('caching', NOW);
    expect(listener).toHaveBeenCalledTimes(3);
  });

  it('notifies subscribers when another tab changes the progress', () => {
    const listener = vi.fn();
    subscribe(listener);
    const value = JSON.stringify({ version: 1, completed: { caching: NOW.toISOString() } });
    localStorage.setItem(PROGRESS_STORAGE_KEY, value);

    window.dispatchEvent(new StorageEvent('storage', { key: PROGRESS_STORAGE_KEY, newValue: value }));
    window.dispatchEvent(new StorageEvent('storage', { key: null }));
    window.dispatchEvent(new StorageEvent('storage', { key: 'something-else', newValue: 'x' }));

    expect(listener).toHaveBeenCalledTimes(2);
    expect(listener).toHaveBeenNthCalledWith(1, { available: true, completed: { caching: NOW.toISOString() } });
  });
});
