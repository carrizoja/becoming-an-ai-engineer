// @vitest-environment node
import { cp, mkdtemp, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';
import { computeFileSourceHash } from '../../src/lib/source-hash';
import { withIsolatedAstroBuild } from '../helpers/astro-build';

const codeBlocksWithoutComments = (source: string): string[] =>
  [...source.matchAll(/```[^\n]*\n([\s\S]*?)```/g)].map((match) =>
    match[1]
      .split('\n')
      .filter((line) => !/^\s*(\/\/|#)/.test(line))
      .join('\n')
  );

describe('CONTRIBUTING.md translation workflow', () => {
  const scratch: string[] = [];
  afterAll(async () => {
    await Promise.all(scratch.map((dir) => rm(dir, { recursive: true, force: true })));
  });

  it('documents the same-filename, sourceHash, and identical-code rules', async () => {
    const guide = await readFile('CONTRIBUTING.md', 'utf-8');
    expect(guide).toContain('## Translate a lesson to Spanish');
    expect(guide).toContain('src/content/lessons/es/<lesson-slug>.mdx');
    expect(guide).toContain('node scripts/source-hash.ts src/content/lessons/en/<lesson-slug>.mdx');
    expect(guide).toContain('sourceHash: "<value>"');
    expect(guide).toContain('Keep every code block identical to the English one');
  });

  it(
    'translating a fixture lesson by following the guide yields a Spanish page with no notice',
    async () => {
      const contentDir = await mkdtemp(path.join(tmpdir(), 'course-translation-guide-'));
      scratch.push(contentDir);
      await cp('tests/fixtures/translation-fallback', contentDir, { recursive: true });

      // Steps 1-4 of the guide: same filename, same numbers, translated prose, recorded hash.
      const english = path.join(contentDir, 'lessons', 'en', 'untranslated-lesson.mdx');
      const hash = await computeFileSourceHash(english);
      await writeFile(
        path.join(contentDir, 'lessons', 'es', 'untranslated-lesson.mdx'),
        `---\nmodule: 0\norder: 2\ntitle: "Lección sin traducir"\nsummary: "Ahora tiene versión en español."\npublished: true\nreadingTime: 4\nsourceHash: "${hash}"\n---\n\nCuerpo traducido siguiendo la guía.\n`
      );

      await withIsolatedAstroBuild(contentDir, async ({ outDir }) => {
        const page = await readFile(
          path.join(outDir, 'es', 'lessons', 'untranslated-lesson', 'index.html'),
          'utf-8'
        );
        expect(page).toContain('Cuerpo traducido siguiendo la guía.');
        expect(page).not.toContain('translation-pending-notice');
        expect(page).not.toContain('translation-outdated-notice');
      });
    },
    60_000
  );

  it('keeps code identical except comments in every published Spanish lesson', async () => {
    const spanishDir = 'src/content/lessons/es';
    for (const file of await readdir(spanishDir)) {
      const spanish = await readFile(path.join(spanishDir, file), 'utf-8');
      const english = await readFile(path.join('src/content/lessons/en', file), 'utf-8');
      expect(codeBlocksWithoutComments(spanish), file).toEqual(codeBlocksWithoutComments(english));
    }
  });
});
