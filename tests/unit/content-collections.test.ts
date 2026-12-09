import { describe, expect, it } from 'vitest';
import {
  lessonFrontmatterSchema,
  moduleFrontmatterSchema,
  parseEntryId,
} from '../../src/lib/catalog';
import { runIsolatedAstroBuildExpectingFailure } from '../helpers/astro-build';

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
          url: 'https://github.com/carrizoja/becoming-an-ai-engineer-labs/tree/main/m0/01',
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
          url: 'https://github.com/carrizoja/becoming-an-ai-engineer-labs/tree/main/m0/01',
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
      const failure = await runIsolatedAstroBuildExpectingFailure(
        'tests/fixtures/invalid-missing-frontmatter'
      );

      expect(failure.code).not.toBe(0);
      const combinedOutput = `${failure.stdout}\n${failure.stderr}`;
      expect(combinedOutput).toMatch(/summary|readingTime|InvalidContentEntryDataError/i);
    },
    30_000
  );
});

describe('published module titles', () => {
  it('omit the "Module N:" prefix, which the site adds when it renders a module title', async () => {
    const { readdir, readFile } = await import('node:fs/promises');
    const prefixed: string[] = [];
    for (const locale of ['en', 'es']) {
      const dir = `src/content/modules/${locale}`;
      for (const file of await readdir(dir)) {
        const source = await readFile(`${dir}/${file}`, 'utf8');
        const title = source.match(/^title:\s*"(.*)"\s*$/m)?.[1] ?? '';
        if (/^(Module|Módulo)\s+\d+\s*:/.test(title)) prefixed.push(`${dir}/${file}: ${title}`);
      }
    }
    expect(prefixed).toEqual([]);
  });
});
