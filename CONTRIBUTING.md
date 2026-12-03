# Contributing Modules and Lessons

Add modules and lessons by creating MDX files in `src/content/`. Astro content collections validate frontmatter at build time and automatically generate the course home list, module lesson lists, and cross-module previous/next lesson navigation without route or component code changes.

## Quick path

### Add a module

1. Create `src/content/modules/en/<module-slug>.mdx` using a lowercase kebab-case slug (for example, `evaluation-basics.mdx` serves `/modules/evaluation-basics`).
2. Add the required module frontmatter (`number`, `title`, `summary`, `published`) and a short overview paragraph below the `---` fence.
3. Run `npm run build` to verify schema validation and static route generation.

### Add a lesson

1. Create `src/content/lessons/en/<lesson-slug>.mdx` using a lowercase kebab-case slug (for example, `measuring-faithfulness.mdx` serves `/lessons/measuring-faithfulness`).
2. Set `module` to the target module's `number`, set `order` to a unique `1`-based integer within that module, fill out `title`, `summary`, `published`, and `readingTime`, and include `exercise` when the lesson has a companion lab.
3. Write the lesson body in Markdown/MDX starting at `##` headings (the layout renders `title` as the page's single `<h1>`).
4. Run `npm run build && npm test` to confirm frontmatter types, ordering, and links pass.

## Directory layout

| Content type | English source path (source of truth) | Generated English URL |
|--------------|----------------------------------------|-----------------------|
| Module | `src/content/modules/en/<module-slug>.mdx` | `/modules/<module-slug>` |
| Lesson | `src/content/lessons/en/<lesson-slug>.mdx` | `/lessons/<lesson-slug>` |

> **Drafts:** Setting `published: false` on a module hides the module from the course home, skips building `/modules/<module-slug>`, and skips building every lesson assigned to that module. Setting `published: false` on an individual lesson hides it from its module list, skips its static page, and removes it from previous/next pagination.

## Frontmatter reference

### Module frontmatter (`src/content/modules/en/<module-slug>.mdx`)

| Field | Type | Required | Rules |
|-------|------|----------|-------|
| `number` | integer (`>= 0`) | Yes | Unique per language (`0`, `1`, `2`, ...). Controls curriculum order on the course home and cross-module lesson sequence. |
| `title` | non-empty string | Yes | Module title without a `"Module N:"` prefix (the UI adds the number automatically). |
| `summary` | non-empty string | Yes | One-sentence description shown on the course home and module header. |
| `published` | boolean | Yes | `true` to publish; `false` to keep in source without building pages. |
| `sourceHash` | non-empty string | No | Used by Spanish translations under `es/` to record the English source revision. Omit on English files. |

### Lesson frontmatter (`src/content/lessons/en/<lesson-slug>.mdx`)

| Field | Type | Required | Rules |
|-------|------|----------|-------|
| `module` | integer (`>= 0`) | Yes | Must match an existing module's `number` in the same language. |
| `order` | integer (`>= 1`) | Yes | Unique within its `module` and language (`1`, `2`, `3`, ...). Controls lesson sequence regardless of filename. |
| `title` | non-empty string | Yes | Lesson title rendered as the page `<h1>` and in pagination links. |
| `summary` | non-empty string | Yes | Short summary shown on the module page and beneath the lesson title. |
| `published` | boolean | Yes | `true` to publish; `false` to keep as a draft without building a page. |
| `readingTime` | positive integer | Yes | Estimated reading time in minutes (for example, `8` renders `8 min read`). |
| `exercise` | object | No | Omit completely when the lesson has no hands-on lab. When present, both `exercise.url` and `exercise.accessPaths` are required. |
| `exercise.url` | `http://` or `https://` URL | When `exercise` is set | Direct link to the lesson folder in the public labs repository. |
| `exercise.accessPaths` | `'ollama' \| 'api-key' \| 'both'` | When `exercise` is set | Declares whether the lab supports local Ollama (`'ollama'`), a learner-supplied provider key (`'api-key'`), or both (`'both'`). |
| `exercise.languages` | list of `'python'`, `'typescript'` | No | Languages the lab is available in. Defaults to both. From Module 2 on, labs are Python-only: set `["python"]`. |
| `exercise.services` | list of `'docker'` | No | Local services the lab needs besides Ollama. Defaults to none; the lesson shows "Requires: Docker" when set. |
| `sourceHash` | non-empty string | No | Used by Spanish translations under `es/` to record the English source revision. Omit on English files. |

After you change a frontmatter schema in `src/lib/catalog.ts`, delete `node_modules/.astro/data-store.json` before building. Astro caches parsed content there and does not notice schema changes made outside `src/content.config.ts`, so new defaults would be missing locally.

## Copy-paste templates

### Module template

```mdx
---
number: 0
title: "Evaluation Basics"
summary: "Measure output quality systematically before changing prompts, models, or retrieval pipelines."
published: true
---

Introduce why repeatable evaluation datasets prevent regressions as your AI application evolves.
```

### Lesson template (with hands-on exercise)

```mdx
---
module: 0
order: 1
title: "Measuring Faithfulness"
summary: "Check whether generated answers stay grounded in the supplied context instead of hallucinating unsupported claims."
published: true
readingTime: 10
exercise:
  url: "https://github.com/carrizoja/becoming-an-ai-engineer-labs/tree/main/module-00-evals/01-measuring-faithfulness"
  accessPaths: "both"
---

Define what faithfulness means for your task before picking an automated metric.

## Build a small labeled check set

Start with twenty representative inputs and verify each failure mode by hand before automating checks.
```

### Lesson template (conceptual lesson without an exercise)

```mdx
---
module: 0
order: 2
title: "Choosing Evaluation Datasets"
summary: "Curate representative inputs and edge cases from real user workflows."
published: true
readingTime: 6
---

Explain how to sample production-like inputs without leaking sensitive user data.
```

## Embed the LLM playground

A lesson can include an interactive playground where learners edit a prompt and run it against local Ollama (the default) or a hosted provider with their own API key. Add it only where running a prompt teaches something.

1. Import the component once, right after the frontmatter.
2. Place `<Playground />` where it belongs in the lesson.
3. Keep `client:visible`: the playground loads its JavaScript only when the learner scrolls to it.
4. Set `locale` to the lesson's language (`"en"` or `"es"`).
5. Set the starting prompt with `initialPrompt`. Use a template literal (backticks) for prompts with several lines.

### Playground snippet

```mdx
import Playground from '@components/Playground';

<Playground
  client:visible
  locale="en"
  initialPrompt={`Summarize the text between <text> tags in one sentence.

<text>
Paste the text here.
</text>`}
/>
```

Learners need nothing else: Ollama is selected by default, and the playground explains how to start it, or how to use their own key, when it cannot connect. In a Spanish translation, keep the same snippet and change only `locale` and the prompt's prose.

## Embed the retrieval playground

The retrieval playground lets learners build a vector index of the course's own lessons (Module 0 and Module 1, in English), ask a question, and see which chunks were retrieved, their similarity scores, and which ones the answer cites. It uses local Ollama by default, or OpenAI or Gemini with the learner's own key; Anthropic is not offered because it has no embeddings API. Add it to RAG lessons where seeing retrieval teaches something.

1. Import the component once, right after the frontmatter.
2. Place `<RagPlayground />` where it belongs and keep `client:visible`.
3. Set `locale` to the lesson's language (`"en"` or `"es"`).
4. Set the starting question with `initialQuestion`. Pick one the corpus can answer, so the first run shows citations.

### Retrieval playground snippet

```mdx
import RagPlayground from '@components/RagPlayground';

<RagPlayground
  client:visible
  locale="en"
  initialQuestion="How do I measure whether two pieces of text mean the same thing?"
/>
```

The corpus comes from `/rag/corpus.json`, which the build generates from the published lessons, so new Module 0 and Module 1 lessons join it automatically. Learners with Ollama need the embedding model: `ollama pull nomic-embed-text`.

## Translate a lesson to Spanish

English is the source of truth. A Spanish file is a translation of one English file, never an independent lesson.

1. Copy `src/content/lessons/en/<lesson-slug>.mdx` to `src/content/lessons/es/<lesson-slug>.mdx`. Keep the **same filename**: the slug links the two versions. Do the same for a module under `src/content/modules/es/`.
2. Keep `module`, `order`, `published`, `readingTime`, and `exercise` exactly as in the English file. Translate `title`, `summary`, and the body prose.
3. Keep every code block identical to the English one. Translate only the comments inside it. Identifiers, file names, commands, and repository links stay in English.
4. Record the English revision you translated:

   ```bash
   node scripts/source-hash.ts src/content/lessons/en/<lesson-slug>.mdx
   ```

   Add the printed value to the Spanish frontmatter as `sourceHash: "<value>"`.
5. Run `npm run build` and `npm test`, then open `/es/lessons/<lesson-slug>` and confirm no notice is shown.

What learners see:

| Situation | Spanish page shows |
|-----------|--------------------|
| No Spanish file | The English content with a notice that the translation is pending. |
| `sourceHash` matches the current English file | The Spanish lesson, no notice. |
| English file changed after translation, or `sourceHash` missing | The Spanish lesson with a notice that the English version is newer, linking to it. |

To update an outdated translation, compare the English file with its previous version (`git log -p src/content/lessons/en/<lesson-slug>.mdx`), apply the changes to the Spanish file, and record the new `sourceHash`.

## Checklist

- [ ] File lives at `src/content/modules/en/<module-slug>.mdx` or `src/content/lessons/en/<lesson-slug>.mdx` with a kebab-case filename.
- [ ] Module `number` is unique across published English modules, and lesson `order` is unique within its `module`.
- [ ] Lesson body headings start at `##` (`<h2>`) and step sequentially without skipping levels.
- [ ] If the lesson includes `exercise`, both `exercise.url` (`https://...`) and `exercise.accessPaths` (`'ollama'`, `'api-key'`, or `'both'`) are set; otherwise `exercise` is omitted completely.
- [ ] Links to other lessons use root-relative paths such as `[Embeddings at a Glance](/lessons/embeddings-at-a-glance)` (`/es/lessons/...` in Spanish). The build adds the GitHub Pages base path, so never write `/becoming-an-ai-engineer/` yourself.
- [ ] Spanish translations keep the English filename, frontmatter numbers, and code blocks, and record the current `sourceHash`.
- [ ] `npm run build` and `npm test` complete with zero errors.

## Next step

Run `npm run dev` and open `http://localhost:4321` to preview your new module or lesson in the browser, or run `npm run test:e2e` to verify end-to-end navigation across module boundaries.
