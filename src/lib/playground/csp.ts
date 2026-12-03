import { PROVIDERS } from './providers';

const OLLAMA_LOOPBACK_ALIAS = 'http://127.0.0.1:11434';

/**
 * connect-src for the whole site: the page may only talk to itself, local
 * Ollama, and the supported providers. A learner's API key therefore cannot
 * be sent anywhere else, even by a compromised dependency.
 */
export function getConnectSrc({ dev = false }: { dev?: boolean } = {}): string {
  const origins = PROVIDERS.map((provider) => provider.apiOrigin);
  const ollama = origins.indexOf('http://localhost:11434');
  origins.splice(ollama + 1, 0, OLLAMA_LOOPBACK_ALIAS);
  // The dev server's hot reload uses a websocket; production builds never include it.
  const devSources = dev ? ['ws://localhost:*'] : [];
  return ["connect-src 'self'", ...origins, ...devSources].join(' ');
}
