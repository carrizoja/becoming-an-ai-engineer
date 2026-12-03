// @vitest-environment node
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  getLocalizedLessonSequence,
  type LessonFrontmatter,
  type ModuleFrontmatter,
  type RawCollectionEntry,
} from '../../src/lib/catalog';
import { withIsolatedAstroBuild } from '../helpers/astro-build';

const lesson = (id: string, order: number, title: string): RawCollectionEntry<LessonFrontmatter> => ({
  id,
  data: { module: 0, order, title, summary: 's', published: true, readingTime: 1 },
});

const modules: RawCollectionEntry<ModuleFrontmatter>[] = [
  { id: 'en/basics', data: { number: 0, title: 'Basics', summary: 's', published: true } },
];

const lessons = [
  lesson('en/one', 1, 'One'),
  lesson('en/two', 2, 'Two'),
  lesson('en/three', 3, 'Three'),
  lesson('es/two', 2, 'Dos'),
];

describe('getLocalizedLessonSequence', () => {
  it('keeps the English curriculum order and uses Spanish entries when they exist', () => {
    const sequence = getLocalizedLessonSequence(modules, lessons, 'es');

    expect(sequence.map((item) => [item.lesson.slug, item.lesson.title, item.lesson.isFallback])).toEqual([
      ['one', 'One', true],
      ['two', 'Dos', false],
      ['three', 'Three', true],
    ]);
    expect(sequence[1].previous?.slug).toBe('one');
    expect(sequence[1].next?.slug).toBe('three');
    expect(sequence[0].module.isFallback).toBe(true);
  });

  it('never marks English pages as fallbacks', () => {
    const sequence = getLocalizedLessonSequence(modules, lessons, 'en');
    expect(sequence.every((item) => !item.lesson.isFallback && !item.module.isFallback)).toBe(true);
  });
});

describe('Spanish URL for an untranslated lesson', () => {
  it(
    'shows the English content with a Spanish pending-translation notice',
    async () => {
      await withIsolatedAstroBuild('tests/fixtures/translation-fallback', async ({ outDir }) => {
        const fallback = await readFile(
          path.join(outDir, 'es', 'lessons', 'untranslated-lesson', 'index.html'),
          'utf-8'
        );
        expect(fallback).toMatch(/<html[^>]*\blang="es"/);
        expect(fallback).toContain('English-only body of the untranslated lesson.');
        expect(fallback).toContain('data-testid="translation-pending-notice"');
        expect(fallback).toContain('La traducción al español de esta lección aún no está disponible');

        const translated = await readFile(
          path.join(outDir, 'es', 'lessons', 'translated-lesson', 'index.html'),
          'utf-8'
        );
        expect(translated).toContain('Cuerpo en español de la lección traducida.');
        expect(translated).not.toContain('translation-pending-notice');

        const english = await readFile(
          path.join(outDir, 'lessons', 'untranslated-lesson', 'index.html'),
          'utf-8'
        );
        expect(english).not.toContain('translation-pending-notice');
        // Localization spec, "Switching on an untranslated lesson": the switcher leads to the Spanish home.
        expect(english).toMatch(/<a[^>]*href="\/es\/"[^>]*data-testid="language-switcher"/);
        // Catalog spec, "Lesson without an exercise": no exercise section at all.
        expect(english).not.toContain('data-testid="lesson-exercise"');
        expect(english).not.toContain('Hands-On Exercise');
      });
    },
    60_000
  );
});
