import type { ProviderId } from './providers';

// Keys live in sessionStorage only: they survive navigation between lessons in
// the same tab and disappear when the tab is closed. Never use localStorage.

export function apiKeyStorageKey(providerId: ProviderId): string {
  return `ai-engineer-course:playground:api-key:${providerId}`;
}

function session(): Storage | null {
  try {
    return typeof window === 'undefined' ? null : window.sessionStorage;
  } catch {
    // Storage can be blocked (privacy settings); the key then lives in memory only.
    return null;
  }
}

export function loadApiKey(providerId: ProviderId): string {
  return session()?.getItem(apiKeyStorageKey(providerId)) ?? '';
}

export function saveApiKey(providerId: ProviderId, apiKey: string): void {
  const storage = session();
  if (!storage) return;
  if (apiKey === '') {
    storage.removeItem(apiKeyStorageKey(providerId));
  } else {
    storage.setItem(apiKeyStorageKey(providerId), apiKey);
  }
}

export function clearApiKey(providerId: ProviderId): void {
  session()?.removeItem(apiKeyStorageKey(providerId));
}
