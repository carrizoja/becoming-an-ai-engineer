// @vitest-environment node
import { execFile } from 'node:child_process';
import { cp, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { promisify } from 'node:util';
import { afterAll, describe, expect, it } from 'vitest';
import { computeSourceHash, getTranslationStatus } from '../../src/lib/source-hash';
import { withIsolatedAstroBuild } from '../helpers/astro-build';

const execFileAsync = promisify(execFile);

describe('computeSourceHash', () => {
  it('is stable across line endings and changes when the content changes', () => {
    expect(computeSourceHash('a\nb\n')).toBe(computeSourceHash('a\r\nb\r\n'));
    expect(computeSourceHash('a\nb\n')).not.toBe(computeSourceHash('a\nc\n'));
  });
});

describe('getTranslationStatus', () => {
  it('is in sync only when the recorded hash matches the current English hash', () => {
    expect(getTranslationStatus('abc', 'abc')).toBe('in-sync');
    expect(getTranslationStatus('old', 'abc')).toBe('outdated');
    expect(getTranslationStatus(undefined, 'abc')).toBe('outdated');
  });
});

describe('source-hash script', () => {
  it('prints the current hash of an English lesson', async () => {
    const file = 'tests/fixtures/translation-fallback/lessons/en/translated-lesson.mdx';
    const { stdout } = await execFileAsync(process.execPath, ['scripts/source-hash.ts', file]);
    expect(stdout.trim()).toBe(computeSourceHash(await readFile(file, 'utf-8')));
  });

  it('fails with a usage message when no file is given', async () => {
    await expect(execFileAsync(process.execPath, ['scripts/source-hash.ts'])).rejects.toMatchObject({
      code: 1,
      stderr: expect.stringContaining('Usage:'),
    });
  });
});

describe('outdated translation notice', () => {
  const scratch: string[] = [];
  afterAll(async () => {
    await Promise.all(scratch.map((dir) => rm(dir, { recursive: true, force: true })));
  });

  it(
    'flags a Spanish lesson whose English source changed and not one that is in sync',
    async () => {
      const contentDir = await mkdtemp(path.join(tmpdir(), 'course-translation-sync-'));
      scratch.push(contentDir);
      await cp('tests/fixtures/translation-fallback', contentDir, { recursive: true });

      const englishFile = path.join(contentDir, 'lessons', 'en', 'translated-lesson.mdx');
      const spanishFile = path.join(contentDir, 'lessons', 'es', 'translated-lesson.mdx');
      const englishSource = await readFile(englishFile, 'utf-8');
      const spanishSource = await readFile(spanishFile, 'utf-8');
      const withHash = (hash: string) =>
        spanishSource.replace('published: true', `published: true\nsourceHash: "${hash}"`);

      await writeFile(spanishFile, withHash(computeSourceHash(englishSource)));
      await withIsolatedAstroBuild(contentDir, async ({ outDir }) => {
        const page = await readFile(
          path.join(outDir, 'es', 'lessons', 'translated-lesson', 'index.html'),
          'utf-8'
        );
        expect(page).not.toContain('translation-outdated-notice');
      });

      await writeFile(englishFile, `${englishSource}\nA new English paragraph.\n`);
      await withIsolatedAstroBuild(contentDir, async ({ outDir }) => {
        const page = await readFile(
          path.join(outDir, 'es', 'lessons', 'translated-lesson', 'index.html'),
          'utf-8'
        );
        expect(page).toContain('data-testid="translation-outdated-notice"');
        expect(page).toContain('La versión en inglés de esta lección es más reciente');
        expect(page).toMatch(/href="\/lessons\/translated-lesson"/);
      });

    },
    90_000
  );
});
