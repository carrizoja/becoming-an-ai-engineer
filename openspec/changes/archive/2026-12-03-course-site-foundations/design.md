# Design

## Context

The repository holds only agent and OpenSpec configuration; there is no application code yet and no git history. The site must be static (no server runtime, no database), bilingual, and able to call LLMs from the browser without the course paying for usage. See proposal.md for motivation and specs/ for the required behavior.

## Goals / Non-Goals

**Goals:**
- A content-first site where adding a lesson means adding an MDX file, not writing code.
- Interactive JavaScript only where a lesson needs it (playground), so lesson pages stay fast.
- One playground component that works with Ollama and hosted providers through a single abstraction.

**Non-Goals:**
- Server-side proxying of LLM requests, user accounts, or any persisted learner data on a server.
- A content management system; content lives in the repository.

## Decisions

### Astro + MDX content collections for modules and lessons
Modules and lessons are Astro content collections with typed frontmatter (module number, order, title, summary, published flag, reading time, exercise link, supported access paths). Pages and navigation are generated from the collections at build time.
- Alternative: Next.js — a server runtime the site does not need, and more JavaScript on every page.
- Alternative: plain HTML/CSS/JS — no content model; navigation and two languages would be maintained by hand.

### Astro built-in i18n routing
`defaultLocale: "en"`, `locales: ["en", "es"]`, `prefixDefaultLocale: false`. Content is stored per language (`content/lessons/en/...`, `content/lessons/es/...`) with matching slugs, so the switcher and fallback can find counterparts by slug.
- Alternative: a third-party i18n library — not needed for two static locales.

### Translation sync by source hash
Each Spanish lesson's frontmatter records `sourceHash`, a hash of its English source file at translation time. The build computes the current English hash; a mismatch renders the outdated notice. Missing Spanish files render the English content inside the Spanish layout with the pending notice.
- Alternative: git commit dates — breaks on shallow clones in CI and on whitespace-only commits.

### Playground as a React island using the Vercel AI SDK in the browser
The playground is a React component hydrated only when visible (`client:visible`). It uses the AI SDK's provider-agnostic `streamText` with an Ollama provider (default) and hosted providers. Supported hosted providers are limited to those whose APIs accept direct browser requests; this is confirmed in a spike task before the provider list is fixed.
- Alternative: hand-written fetch per provider — duplicates streaming and error handling per provider, and teaches less of the abstraction the course recommends.
- Alternative: a server proxy — contradicts the no-cost, keys-stay-local decision.

### Spike results (task 4.1, 2026-12-03)
CORS preflights (`OPTIONS`, `Origin: https://example.com`) against each provider's streaming endpoint:

| Provider | Endpoint | Browser access | Notes |
|----------|----------|----------------|-------|
| OpenAI | `api.openai.com/v1/responses`, `/v1/chat/completions` | Allowed | Key sent as `Authorization: Bearer`. |
| Anthropic | `api.anthropic.com/v1/messages` | Allowed | Requires the `anthropic-dangerous-direct-browser-access: true` header. |
| Google Gemini | `generativelanguage.googleapis.com/v1beta/...:streamGenerateContent` | Allowed | Key sent as `x-goog-api-key`. |
| Groq, Mistral, OpenRouter | chat completions endpoints | Allowed | Verified, not offered at launch. |
| Ollama | `localhost:11434/v1/chat/completions` | Allowed for `localhost` origins only | A non-local origin gets `403` until the learner sets `OLLAMA_ORIGINS` to the site's origin. |

**Chosen providers at launch:** Ollama (default), OpenAI, Anthropic, Google Gemini.

**Ollama through its OpenAI-compatible API.** The community `ollama-ai-provider-v2` requires zod 4, which conflicts with Astro 5's zod 3. The playground uses `@ai-sdk/openai-compatible` against `http://localhost:11434/v1` instead: no extra dependency, and it shows learners that "OpenAI-compatible" is a real interoperability layer.

Live check (2026-12-03, Chromium, deployed origin): calling `localhost` from `https://carrizoja.github.io` needs two permissions. First, Chrome's Local Network Access prompt must be allowed (headless Chromium denies it, so the request fails before reaching Ollama). Second, Ollama must allow the origin through `OLLAMA_ORIGINS`. The playground's unreachable-Ollama guidance lists both.

### API keys in sessionStorage, read only at request time
Keys are stored in `sessionStorage` under a playground-specific key, read when a request is built, and never placed in URLs, logs, analytics events, or error messages. The site ships no analytics at launch, which keeps the "only the provider receives the key" guarantee simple to verify. A Content Security Policy (meta tag) sets `default-src 'self'`, `img-src 'self' data:`, `form-action 'self'`, and `object-src 'none'`, and opens `connect-src` only to `localhost` Ollama and the supported provider API hosts, so fetch, image beacons, and form posts cannot carry the key elsewhere. The key input is uncontrolled so React never mirrors the key into the page HTML, and the SDK's default error logging is disabled because provider errors can echo the key. Residual risk: inline scripts stay allowed (Astro hydrates islands inline), and CSP cannot stop a script from navigating the page to another URL; minimal client dependencies and the lockfile remain the defense there.
- Alternative: `localStorage` — persists across sessions, which the spec forbids.
- Alternative: memory only — lost on every navigation between lessons; poor experience.

### Error classification
Provider errors are mapped to categories (invalid key, rate limit, model not found, network, Ollama unreachable) from HTTP status and fetch failure type. A failed fetch to the Ollama endpoint is treated as "unreachable" and shows the setup guidance, including `OLLAMA_ORIGINS`.

### Tailwind CSS with design tokens in the theme
Tailwind v4 with tokens for color, type, and spacing defined once, so both languages and all modules share one visual system. The visual direction is designed in a dedicated task before page styling.

### Exercises in a separate public labs repository
Exercises live in a separate public repository (one folder per module/lesson) so learners can clone them without the site source, and so the repository itself is the author's public portfolio. Python exercises use LiteLLM; TypeScript exercises use the AI SDK; both default to Ollama.

## Risks / Trade-offs

- [Some hosted providers reject browser requests (CORS) or require opt-in headers] → Spike task confirms each provider; only verified providers are offered.
- [Learners without capable hardware cannot run Ollama] → Hosted-provider path with their own key; lessons state minimum hardware.
- [Browser calls to local Ollama are blocked unless the site origin is allowed] → Setup guidance in M0 and in the unreachable-Ollama message.
- [A malicious dependency could read sessionStorage] → Minimal client dependencies, lockfile, CSP `connect-src` allowlist.
- [Spanish content lags behind English] → Outdated and pending notices make the lag visible instead of silent.
- [The author is learning while teaching] → "Learning in public" framing on the home page; every lesson links its working exercise as evidence.

## Migration Plan

New project; no migration. Deployment is a static build to a static host. Rollback is redeploying the previous build.

## Open Questions

- Which static host (Cloudflare Pages, GitHub Pages, Vercel, Netlify) — any of them serves the build unchanged.
- Name of the public labs repository.
- Spanish variant: neutral Spanish assumed; es-AR would change only wording in the content.
