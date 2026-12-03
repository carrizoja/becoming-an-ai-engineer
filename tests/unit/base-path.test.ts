// @vitest-environment node
import { cp, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { withBase } from '../../src/lib/catalog';
import { withIsolatedAstroBuild } from '../helpers/astro-build';

describe('withBase', () => {
  it('leaves paths unchanged at the root base', () => {
    expect(withBase('/', '/')).toBe('/');
    expect(withBase('/lessons/a', '/')).toBe('/lessons/a');
  });

  it('prefixes paths with a project sub-path, with or without a trailing slash', () => {
    expect(withBase('/', '/becoming-an-ai-engineer/')).toBe('/becoming-an-ai-engineer/');
    expect(withBase('/es/lessons/a', '/becoming-an-ai-engineer')).toBe(
      '/becoming-an-ai-engineer/es/lessons/a'
    );
  });
});

describe('build under a GitHub Pages project path', () => {
  it(
    'prefixes every internal link with BASE_PATH',
    async () => {
      process.env.BASE_PATH = '/becoming-an-ai-engineer';
      try {
        await withIsolatedAstroBuild('tests/fixtures/translation-fallback', async ({ outDir }) => {
          const home = await readFile(path.join(outDir, 'index.html'), 'utf-8');
          const lesson = await readFile(
            path.join(outDir, 'lessons', 'translated-lesson', 'index.html'),
            'utf-8'
          );

          expect(home).toContain('href="/becoming-an-ai-engineer/modules/basics"');
          expect(home).toContain('href="/becoming-an-ai-engineer/es/"');
          expect(lesson).toContain('href="/becoming-an-ai-engineer/lessons/untranslated-lesson"');
          expect(lesson).toContain('href="/becoming-an-ai-engineer/es/lessons/translated-lesson"');
          const internalRootLinks = [...home.matchAll(/href="(\/[^"]*)"/g)]
            .map((match) => match[1])
            .filter((href) => !href.startsWith('/becoming-an-ai-engineer/'));
          expect(internalRootLinks).toEqual([]);
        });
      } finally {
        delete process.env.BASE_PATH;
      }
    },
    60_000
  );

  it(
    'prefixes root-relative markdown links in lesson bodies with BASE_PATH',
    async () => {
      const contentDir = await mkdtemp(path.join(tmpdir(), 'course-base-links-'));
      await cp('tests/fixtures/translation-fallback', contentDir, { recursive: true });
      const lessonFile = path.join(contentDir, 'lessons', 'en', 'untranslated-lesson.mdx');
      await writeFile(
        lessonFile,
        `${await readFile(lessonFile, 'utf-8')}\nSee [the other lesson](/lessons/translated-lesson), [the docs](https://example.com/x), and [a section](#top).\n`
      );
      process.env.BASE_PATH = '/becoming-an-ai-engineer';
      try {
        await withIsolatedAstroBuild(contentDir, async ({ outDir }) => {
          const page = await readFile(
            path.join(outDir, 'lessons', 'untranslated-lesson', 'index.html'),
            'utf-8'
          );
          expect(page).toContain('href="/becoming-an-ai-engineer/lessons/translated-lesson"');
          expect(page).not.toContain('href="/lessons/translated-lesson"');
          expect(page).toContain('href="https://example.com/x"');
          expect(page).toContain('href="#top"');
        });
      } finally {
        delete process.env.BASE_PATH;
        await rm(contentDir, { recursive: true, force: true });
      }
    },
    60_000
  );
});
