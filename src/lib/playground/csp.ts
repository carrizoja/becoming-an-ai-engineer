import { PROVIDERS } from './providers';

const OLLAMA_LOOPBACK_ALIAS = 'http://127.0.0.1:11434';

/**
 * connect-src: fetch and streaming may only reach the site, local Ollama, and
 * the supported providers.
 */
/**
 * The site's full policy. Every request type is limited to the site itself, so
 * image beacons, form posts, and plugins cannot carry data away; only
 * connect-src opens up, and only to Ollama and the supported providers.
 * Inline scripts and styles stay allowed because Astro hydrates islands with
 * inline scripts; they still cannot send data to an unlisted host.
 */
export function getContentSecurityPolicy({ dev = false }: { dev?: boolean } = {}): string {
  return [
    "default-src 'self'",
    "script-src 'self' 'unsafe-inline'",
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data:",
    "font-src 'self'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    getConnectSrc({ dev }),
  ].join('; ');
}

export function getConnectSrc({ dev = false }: { dev?: boolean } = {}): string {
  const origins = PROVIDERS.map((provider) => provider.apiOrigin);
  const ollama = origins.indexOf('http://localhost:11434');
  origins.splice(ollama + 1, 0, OLLAMA_LOOPBACK_ALIAS);
  // The dev server's hot reload uses a websocket; production builds never include it.
  const devSources = dev ? ['ws://localhost:*'] : [];
  return ["connect-src 'self'", ...origins, ...devSources].join(' ');
}
