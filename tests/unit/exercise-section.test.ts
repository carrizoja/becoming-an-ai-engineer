import { describe, expect, it } from 'vitest';
import {
  formatAccessPaths,
  getPublishedLessonsForModule,
  type LessonFrontmatter,
  type RawCollectionEntry,
} from '../../src/lib/catalog';

describe('formatAccessPaths', () => {
  it('formats supported LLM access paths in English', () => {
    expect(formatAccessPaths('ollama', 'en')).toBe('Local Ollama');
    expect(formatAccessPaths('api-key', 'en')).toBe('Own API key');
    expect(formatAccessPaths('both', 'en')).toBe('Local Ollama and own API key');
  });

  it('formats supported LLM access paths in neutral Spanish', () => {
    expect(formatAccessPaths('ollama', 'es')).toBe('Ollama local');
    expect(formatAccessPaths('api-key', 'es')).toBe('Clave de API propia');
    expect(formatAccessPaths('both', 'es')).toBe('Ollama local y clave de API propia');
  });
});

describe('lesson exercise presence in catalog', () => {
  const entries: RawCollectionEntry<LessonFrontmatter>[] = [
    {
      id: 'en/no-exercise',
      data: {
        module: 0,
        order: 1,
        title: 'Conceptual Lesson',
        summary: 'No exercise attached.',
        published: true,
        readingTime: 5,
      },
    },
    {
      id: 'en/with-exercise',
      data: {
        module: 0,
        order: 2,
        title: 'Practical Lesson',
        summary: 'Has a runnable lab.',
        published: true,
        readingTime: 8,
        exercise: {
          url: 'https://github.com/carrizoja/becoming-an-ai-engineer-labs/tree/main/m0/02',
          accessPaths: 'both',
          languages: ['python', 'typescript'],
          services: [],
        },
      },
    },
  ];

  it('preserves exercise metadata only on lessons that declare an exercise', () => {
    const lessons = getPublishedLessonsForModule(entries, 0, 'en');

    expect(lessons[0]?.exercise).toBeUndefined();
    expect(lessons[1]?.exercise).toEqual({
      url: 'https://github.com/carrizoja/becoming-an-ai-engineer-labs/tree/main/m0/02',
      accessPaths: 'both',
      languages: ['python', 'typescript'],
      services: [],
    });
  });
});
