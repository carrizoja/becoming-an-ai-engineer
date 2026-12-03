# Becoming an AI Engineer

A bilingual (English / Spanish) course I am building while learning AI engineering in public. Each lesson comes with a runnable exercise in [becoming-an-ai-engineer-labs](https://github.com/carrizoja/becoming-an-ai-engineer-labs), in Python and TypeScript, that works for free with a local model through [Ollama](https://ollama.com) or with your own API key.

## What is here

- **Module 0: Foundations**: what an LLM is, tokens and context windows, embeddings, provider-agnostic APIs, local models.
- **Module 1: Prompt Engineering**: prompt anatomy, few-shot prompting, structured output, tool calling, testing prompts.
- An in-browser **playground** in some lessons: it uses Ollama by default, or your own OpenAI, Anthropic, or Gemini key. The key stays in your browser tab and is sent only to the provider you pick.

## Stack

Astro (static site, deployed to GitHub Pages: https://carrizoja.github.io/becoming-an-ai-engineer/) · MDX content collections · React islands · Tailwind CSS v4 · Vercel AI SDK · Vitest · Playwright. Specs and design decisions live in [`openspec/`](openspec/).

## Run it locally

```bash
npm install
npm run dev          # http://localhost:4321
npm run build        # type check and static build to dist/
npm test             # unit tests (Vitest)
npm run test:e2e     # browser tests (Playwright)
```

To write or translate a lesson, see [CONTRIBUTING.md](CONTRIBUTING.md).
