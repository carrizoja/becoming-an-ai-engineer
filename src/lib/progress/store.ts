// The learner's progress lives only in this browser's localStorage, under one key.
// It holds lesson slugs and the date each was completed, nothing else, and is never sent
// anywhere. Unlike the playground's API keys (sessionStorage, see playground/key-store.ts),
// progress is not secret and must survive closing the tab.

export const PROGRESS_STORAGE_KEY = 'ai-engineer-course:progress';
const PROGRESS_VERSION = 1;
const CHANGED_EVENT = 'ai-engineer-course:progress-changed';

/** Lesson slug -> ISO date it was first marked complete. */
export type CompletedLessons = Readonly<Record<string, string>>;

export type ProgressState =
  | { readonly available: true; readonly completed: CompletedLessons }
  | { readonly available: false };

const UNAVAILABLE: ProgressState = { available: false };

function storage(): Storage | null {
  try {
    return typeof window === 'undefined' ? null : window.localStorage;
  } catch {
    // Blocked by privacy settings. Nothing is kept in memory instead: pretending to save
    // would tell the learner their progress is recorded when it is not.
    return null;
  }
}

function parse(raw: string | null): Record<string, string> {
  if (raw === null) return {};
  try {
    const data: unknown = JSON.parse(raw);
    if (typeof data !== 'object' || data === null) return {};
    const { version, completed } = data as { version?: unknown; completed?: unknown };
    if (version !== PROGRESS_VERSION) return {};
    if (typeof completed !== 'object' || completed === null || Array.isArray(completed)) return {};
    const entries = Object.entries(completed);
    if (!entries.every(([slug, date]) => slug !== '' && typeof date === 'string')) return {};
    return Object.fromEntries(entries) as Record<string, string>;
  } catch {
    return {};
  }
}

function read(store: Storage): ProgressState {
  try {
    return { available: true, completed: parse(store.getItem(PROGRESS_STORAGE_KEY)) };
  } catch {
    return UNAVAILABLE;
  }
}

function write(update: (completed: Record<string, string>) => void): ProgressState {
  const store = storage();
  if (!store) return UNAVAILABLE;
  const current = read(store);
  if (!current.available) return UNAVAILABLE;
  const completed = { ...current.completed };
  update(completed);
  try {
    if (Object.keys(completed).length === 0) {
      store.removeItem(PROGRESS_STORAGE_KEY);
    } else {
      store.setItem(PROGRESS_STORAGE_KEY, JSON.stringify({ version: PROGRESS_VERSION, completed }));
    }
  } catch {
    return UNAVAILABLE;
  }
  const state: ProgressState = { available: true, completed };
  window.dispatchEvent(new CustomEvent<ProgressState>(CHANGED_EVENT, { detail: state }));
  return state;
}

function requireSlug(slug: string): void {
  if (slug === '') throw new Error('A lesson slug is required.');
}

export function loadProgress(): ProgressState {
  const store = storage();
  return store ? read(store) : UNAVAILABLE;
}

export function markComplete(slug: string, now: Date = new Date()): ProgressState {
  requireSlug(slug);
  return write((completed) => {
    completed[slug] ??= now.toISOString();
  });
}

export function unmarkComplete(slug: string): ProgressState {
  requireSlug(slug);
  return write((completed) => {
    delete completed[slug];
  });
}

export function resetProgress(): ProgressState {
  return write((completed) => {
    for (const slug of Object.keys(completed)) delete completed[slug];
  });
}

/**
 * Calls `listener` with the new state after every change: in this tab (each write), and in
 * other tabs of the same site (the browser's `storage` event). Returns the unsubscribe function.
 */
export function subscribe(listener: (state: ProgressState) => void): () => void {
  const onChanged = (event: Event) => listener((event as CustomEvent<ProgressState>).detail);
  const onStorage = (event: StorageEvent) => {
    // `key` is null when another tab clears all of this site's storage.
    if (event.key === PROGRESS_STORAGE_KEY || event.key === null) listener(loadProgress());
  };
  window.addEventListener(CHANGED_EVENT, onChanged);
  window.addEventListener('storage', onStorage);
  return () => {
    window.removeEventListener(CHANGED_EVENT, onChanged);
    window.removeEventListener('storage', onStorage);
  };
}
