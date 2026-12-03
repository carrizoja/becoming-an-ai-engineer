import { execFile } from 'node:child_process';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { promisify } from 'node:util';
import { describe, expect, it } from 'vitest';
import {
  lessonFrontmatterSchema,
  moduleFrontmatterSchema,
  parseEntryId,
} from '../../src/lib/catalog';

const execFileAsync = promisify(execFile);

describe('moduleFrontmatterSchema', () => {
  it('accepts valid module frontmatter including module 0 and optional sourceHash', () => {
    const parsed = moduleFrontmatterSchema.safeParse({
      number: 0,
      title: 'Foundations',
      summary: 'Core mental models for working with large language models.',
      published: true,
    });
    expect(parsed.success).toBe(true);

    const parsedSpanish = moduleFrontmatterSchema.safeParse({
      number: 1,
      title: 'Ingeniería de Prompts',
      summary: 'Diseño estructurado y evaluación de prompts.',
      published: true,
      sourceHash: 'abc123def456',
    });
    expect(parsedSpanish.success).toBe(true);
  });

  it('rejects module frontmatter missing required fields or with negative number', () => {
    expect(
      moduleFrontmatterSchema.safeParse({
        title: 'Foundations',
        summary: 'Missing module number.',
        published: true,
      }).success
    ).toBe(false);

    expect(
      moduleFrontmatterSchema.safeParse({
        number: -1,
        title: 'Negative',
        summary: 'Negative module number.',
        published: true,
      }).success
    ).toBe(false);

    expect(
      moduleFrontmatterSchema.safeParse({
        number: 0,
        title: '',
        summary: 'Empty title.',
        published: true,
      }).success
    ).toBe(false);
  });
});

describe('lessonFrontmatterSchema', () => {
  const validBaseLesson = {
    module: 0,
    order: 1,
    title: 'What an LLM Is',
    summary: 'How next-token prediction turns text corpora into general-purpose reasoning tools.',
    published: true,
    readingTime: 6,
  };

  it('accepts valid lessons with and without an exercise across all access paths', () => {
    expect(lessonFrontmatterSchema.safeParse(validBaseLesson).success).toBe(true);

    for (const accessPaths of ['ollama', 'api-key', 'both'] as const) {
      const result = lessonFrontmatterSchema.safeParse({
        ...validBaseLesson,
        exercise: {
          url: 'https://github.com/ai-engineer-course/labs/tree/main/m0/01',
          accessPaths,
        },
      });
      expect(result.success).toBe(true);
    }
  });

  it('rejects lessons missing required fields or with invalid exercise metadata', () => {
    for (const requiredKey of ['module', 'order', 'title', 'summary', 'published', 'readingTime'] as const) {
      const incomplete = { ...validBaseLesson };
      delete incomplete[requiredKey];
      expect(lessonFrontmatterSchema.safeParse(incomplete).success).toBe(false);
    }

    expect(
      lessonFrontmatterSchema.safeParse({
        ...validBaseLesson,
        order: 0,
      }).success
    ).toBe(false);

    expect(
      lessonFrontmatterSchema.safeParse({
        ...validBaseLesson,
        readingTime: 0,
      }).success
    ).toBe(false);

    expect(
      lessonFrontmatterSchema.safeParse({
        ...validBaseLesson,
        exercise: {
          url: 'https://github.com/ai-engineer-course/labs/tree/main/m0/01',
        },
      }).success
    ).toBe(false);

    expect(
      lessonFrontmatterSchema.safeParse({
        ...validBaseLesson,
        exercise: {
          url: 'javascript:alert(1)',
          accessPaths: 'ollama',
        },
      }).success
    ).toBe(false);
  });
});

describe('parseEntryId', () => {
  it('extracts locale and slug from locale-prefixed collection entry IDs', () => {
    expect(parseEntryId('en/foundations')).toEqual({ locale: 'en', slug: 'foundations' });
    expect(parseEntryId('es/what-is-an-llm')).toEqual({ locale: 'es', slug: 'what-is-an-llm' });
  });

  it('throws when entry ID lacks a supported locale prefix or slug', () => {
    expect(() => parseEntryId('foundations')).toThrow(/Invalid content entry ID/);
    expect(() => parseEntryId('fr/foundations')).toThrow(/Invalid content entry ID/);
    expect(() => parseEntryId('en/')).toThrow(/Invalid content entry ID/);
  });
});

describe('astro build frontmatter enforcement', () => {
  it(
    'fails the build when a lesson is missing required frontmatter',
    async () => {
      const tempRoot = await mkdtemp(path.join(tmpdir(), 'course-invalid-build-'));
      const outDir = path.join(tempRoot, 'dist');
      const cacheDir = path.join(tempRoot, '.astro');
      const fixtureDir = path.resolve('tests/fixtures/invalid-missing-frontmatter');

      try {
        let buildError: (Error & { code?: number; stdout?: string; stderr?: string }) | undefined;
        try {
          await execFileAsync('npx', ['astro', 'build', '--force', '--outDir', outDir], {
            cwd: process.cwd(),
            env: {
              ...process.env,
              COURSE_CONTENT_DIR: fixtureDir,
              ASTRO_CACHE_DIR: cacheDir,
            },
          });
        } catch (err) {
          buildError = err as Error & { code?: number; stdout?: string; stderr?: string };
        }

        expect(buildError).toBeDefined();
        expect(buildError?.code).not.toBe(0);
        const combinedOutput = `${buildError?.stdout ?? ''}\n${buildError?.stderr ?? ''}`;
        expect(combinedOutput).toMatch(/summary|readingTime|InvalidContentEntryDataError/i);
      } finally {
        await rm(tempRoot, { recursive: true, force: true });
      }
    },
    30_000
  );
});
