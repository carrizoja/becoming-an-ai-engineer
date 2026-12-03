import { execFile } from 'node:child_process';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { promisify } from 'node:util';
import { describe, expect, it } from 'vitest';
import {
  formatReadingTime,
  getPublishedLessonsForModule,
  type LessonFrontmatter,
  type RawCollectionEntry,
} from '../../src/lib/catalog';

const execFileAsync = promisify(execFile);

describe('getPublishedLessonsForModule', () => {
  const sampleLessons: RawCollectionEntry<LessonFrontmatter>[] = [
    {
      id: 'en/a-second',
      data: {
        module: 1,
        order: 2,
        title: 'Few-Shot Prompting',
        summary: 'Demonstrate behavior with examples.',
        published: true,
        readingTime: 9,
      },
    },
    {
      id: 'en/z-first',
      data: {
        module: 1,
        order: 1,
        title: 'Prompt Anatomy',
        summary: 'Structure instructions clearly.',
        published: true,
        readingTime: 7,
      },
    },
    {
      id: 'en/draft-lesson',
      data: {
        module: 1,
        order: 3,
        title: 'Draft Lesson',
        summary: 'Unpublished lesson.',
        published: false,
        readingTime: 11,
      },
    },
    {
      id: 'en/other-module',
      data: {
        module: 0,
        order: 1,
        title: 'What an LLM Is',
        summary: 'Module 0 lesson.',
        published: true,
        readingTime: 6,
      },
    },
    {
      id: 'es/z-first',
      data: {
        module: 1,
        order: 1,
        title: 'Anatomía de un Prompt',
        summary: 'Versión en español.',
        published: true,
        readingTime: 7,
      },
    },
  ];

  it('returns published lessons for the target module and locale in ascending order', () => {
    const lessons = getPublishedLessonsForModule(sampleLessons, 1, 'en');

    expect(
      lessons.map((lesson) => ({
        order: lesson.order,
        slug: lesson.slug,
        title: lesson.title,
        readingTime: formatReadingTime(lesson.readingTime, 'en'),
      }))
    ).toEqual([
      { order: 1, slug: 'z-first', title: 'Prompt Anatomy', readingTime: '7 min read' },
      { order: 2, slug: 'a-second', title: 'Few-Shot Prompting', readingTime: '9 min read' },
    ]);
  });

  it('rejects duplicate lesson order within the same module and locale', () => {
    const duplicateOrder: RawCollectionEntry<LessonFrontmatter>[] = [
      {
        id: 'en/lesson-a',
        data: {
          module: 0,
          order: 1,
          title: 'Lesson A',
          summary: 'Summary A',
          published: true,
          readingTime: 5,
        },
      },
      {
        id: 'en/lesson-b',
        data: {
          module: 0,
          order: 1,
          title: 'Lesson B',
          summary: 'Summary B',
          published: true,
          readingTime: 6,
        },
      },
    ];

    expect(() => getPublishedLessonsForModule(duplicateOrder, 0, 'en')).toThrow(
      /Duplicate lesson order 1 in module 0/
    );
  });
});

describe('fixture module page build', () => {
  it(
    'builds a fixture module page with lessons strictly ordered and showing reading times',
    async () => {
      const tempRoot = await mkdtemp(path.join(tmpdir(), 'course-module-fixture-'));
      const outDir = path.join(tempRoot, 'dist');
      const cacheDir = path.join(tempRoot, '.astro');
      const fixtureDir = path.resolve('tests/fixtures/module-ordering');

      try {
        await execFileAsync('npx', ['astro', 'build', '--force', '--outDir', outDir], {
          cwd: process.cwd(),
          env: {
            ...process.env,
            COURSE_CONTENT_DIR: fixtureDir,
            ASTRO_CACHE_DIR: cacheDir,
          },
        });

        const html = await readFile(
          path.join(outDir, 'modules', 'testing-module', 'index.html'),
          'utf-8'
        );
        const doc = new DOMParser().parseFromString(html, 'text/html');
        const listItems = Array.from(
          doc.querySelectorAll('[data-testid="lesson-list"] > li')
        );

        expect(listItems).toHaveLength(3);

        const rendered = listItems.map((item) => ({
          linkText: item.querySelector('a')?.textContent?.trim(),
          href: item.querySelector('a')?.getAttribute('href'),
          text: item.textContent ?? '',
        }));

        expect(rendered[0]?.href).toBe('/lessons/z-first-step');
        expect(rendered[0]?.linkText).toContain('First Step in Z File');
        expect(rendered[0]?.text).toContain('5 min read');

        expect(rendered[1]?.href).toBe('/lessons/a-second-step');
        expect(rendered[1]?.linkText).toContain('Second Step in A File');
        expect(rendered[1]?.text).toContain('8 min read');

        expect(rendered[2]?.href).toBe('/lessons/m-third-step');
        expect(rendered[2]?.linkText).toContain('Third Step in M File');
        expect(rendered[2]?.text).toContain('12 min read');

        expect(html).not.toContain('Hidden Draft Lesson');
      } finally {
        await rm(tempRoot, { recursive: true, force: true });
      }
    },
    30_000
  );
});
