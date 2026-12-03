import { APICallError } from 'ai';
import type { ProviderId } from './providers';

export type PlaygroundErrorCategory =
  | 'invalid-key'
  | 'rate-limit'
  | 'model-not-found'
  | 'network'
  | 'ollama-unreachable'
  | 'provider-error'
  | 'aborted';

function isAbort(error: unknown): boolean {
  // DOMException is not an Error subclass in every runtime, so check the name.
  return typeof error === 'object' && error !== null && (error as { name?: unknown }).name === 'AbortError';
}

/** A failed connection: the browser reports CORS rejections the same way. */
function isConnectionFailure(error: unknown): boolean {
  if (error instanceof TypeError) return true;
  return APICallError.isInstance(error) && error.statusCode === undefined;
}

/**
 * Maps a provider failure to a category the learner can act on. Only the
 * category is shown, never the provider's raw message, which may echo the key.
 */
export function classifyError(error: unknown, providerId: ProviderId): PlaygroundErrorCategory {
  if (isAbort(error)) return 'aborted';

  const status = APICallError.isInstance(error) ? error.statusCode : undefined;

  if (providerId === 'ollama') {
    if (status === 404) return 'model-not-found';
    if (isConnectionFailure(error) || status === 403) return 'ollama-unreachable';
    return 'provider-error';
  }

  if (isConnectionFailure(error)) return 'network';
  if (status === 401 || status === 403) return 'invalid-key';
  if (status === 429) return 'rate-limit';
  if (status === 404) return 'model-not-found';
  return 'provider-error';
}
