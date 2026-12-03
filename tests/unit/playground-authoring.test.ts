// @vitest-environment node
import { cp, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';
import { withIsolatedAstroBuild } from '../helpers/astro-build';

describe('CONTRIBUTING.md playground guide', () => {
  const scratch: string[] = [];
  afterAll(async () => {
    await Promise.all(scratch.map((dir) => rm(dir, { recursive: true, force: true })));
  });

  it('documents how to embed the playground and set a starting prompt', async () => {
    const guide = await readFile('CONTRIBUTING.md', 'utf-8');
    expect(guide).toContain('## Embed the LLM playground');
    expect(guide).toContain("import Playground from '@components/Playground';");
    expect(guide).toContain('client:visible');
    expect(guide).toContain('initialPrompt');
  });

  it(
    'a fixture lesson that embeds the playground as documented builds with the island',
    async () => {
      const guide = await readFile('CONTRIBUTING.md', 'utf-8');
      const snippet = guide.match(/### Playground snippet\n\n```mdx\n([\s\S]*?)```/)?.[1];
      expect(snippet).toBeDefined();

      const contentDir = await mkdtemp(path.join(tmpdir(), 'course-playground-guide-'));
      scratch.push(contentDir);
      await cp('tests/fixtures/translation-fallback', contentDir, { recursive: true });
      const lessonFile = path.join(contentDir, 'lessons', 'en', 'translated-lesson.mdx');
      await writeFile(lessonFile, `${await readFile(lessonFile, 'utf-8')}\n${snippet}`);

      await withIsolatedAstroBuild(contentDir, async ({ outDir }) => {
        const page = await readFile(
          path.join(outDir, 'lessons', 'translated-lesson', 'index.html'),
          'utf-8'
        );
        expect(page).toMatch(/<astro-island[^>]*component-url="[^"]*Playground/);
        expect(page).toContain('data-testid="playground"');
        expect(page).toContain('Summarize the text between');
      });
    },
    60_000
  );

  it('documents how to embed the retrieval playground and set a starting question', async () => {
    const guide = await readFile('CONTRIBUTING.md', 'utf-8');
    expect(guide).toContain('## Embed the retrieval playground');
    expect(guide).toContain("import RagPlayground from '@components/RagPlayground';");
    expect(guide).toContain('initialQuestion');
  });

  it(
    'a fixture lesson that embeds the retrieval playground as documented builds with the island',
    async () => {
      const guide = await readFile('CONTRIBUTING.md', 'utf-8');
      const snippet = guide.match(/### Retrieval playground snippet\n\n```mdx\n([\s\S]*?)```/)?.[1];
      expect(snippet).toBeDefined();

      const contentDir = await mkdtemp(path.join(tmpdir(), 'course-rag-playground-guide-'));
      scratch.push(contentDir);
      await cp('tests/fixtures/translation-fallback', contentDir, { recursive: true });
      const lessonFile = path.join(contentDir, 'lessons', 'en', 'translated-lesson.mdx');
      await writeFile(lessonFile, `${await readFile(lessonFile, 'utf-8')}\n${snippet}`);

      await withIsolatedAstroBuild(contentDir, async ({ outDir }) => {
        const page = await readFile(
          path.join(outDir, 'lessons', 'translated-lesson', 'index.html'),
          'utf-8'
        );
        expect(page).toMatch(/<astro-island[^>]*component-url="[^"]*RagPlayground/);
        expect(page).toContain('data-testid="rag-playground"');
        expect(page).toContain('How do I measure');
      });
    },
    60_000
  );
});
