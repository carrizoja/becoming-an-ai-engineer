import { describe, expect, it } from 'vitest';
import {
  getCurriculumLessonSequence,
  type LessonFrontmatter,
  type ModuleFrontmatter,
  type RawCollectionEntry,
} from '../../src/lib/catalog';

describe('getCurriculumLessonSequence', () => {
  const modules: RawCollectionEntry<ModuleFrontmatter>[] = [
    {
      id: 'en/prompt-engineering',
      data: {
        number: 1,
        title: 'Prompt Engineering',
        summary: 'Module 1 summary.',
        published: true,
      },
    },
    {
      id: 'en/foundations',
      data: {
        number: 0,
        title: 'Foundations',
        summary: 'Module 0 summary.',
        published: true,
      },
    },
    {
      id: 'en/rag-systems',
      data: {
        number: 2,
        title: 'RAG Systems',
        summary: 'Unpublished Module 2.',
        published: false,
      },
    },
  ];

  const lessons: RawCollectionEntry<LessonFrontmatter>[] = [
    {
      id: 'en/tokens-and-context-windows',
      data: {
        module: 0,
        order: 2,
        title: 'Tokens and Context Windows',
        summary: 'Last lesson of M0.',
        published: true,
        readingTime: 8,
      },
    },
    {
      id: 'en/what-is-an-llm',
      data: {
        module: 0,
        order: 1,
        title: 'What an LLM Is',
        summary: 'First lesson of M0.',
        published: true,
        readingTime: 6,
      },
    },
    {
      id: 'en/hidden-m0-draft',
      data: {
        module: 0,
        order: 3,
        title: 'Hidden M0 Draft',
        summary: 'Unpublished lesson in M0.',
        published: false,
        readingTime: 5,
      },
    },
    {
      id: 'en/few-shot-prompting',
      data: {
        module: 1,
        order: 2,
        title: 'Few-Shot Prompting',
        summary: 'Last lesson of M1.',
        published: true,
        readingTime: 9,
      },
    },
    {
      id: 'en/prompt-anatomy',
      data: {
        module: 1,
        order: 1,
        title: 'Prompt Anatomy',
        summary: 'First lesson of M1.',
        published: true,
        readingTime: 7,
      },
    },
    {
      id: 'en/lesson-in-unpublished-module',
      data: {
        module: 2,
        order: 1,
        title: 'Published Flag Inside Unpublished Module',
        summary: 'Should not appear because module 2 is unpublished.',
        published: true,
        readingTime: 10,
      },
    },
  ];

  it('orders lessons across modules and links previous/next across module boundaries', () => {
    const sequence = getCurriculumLessonSequence(modules, lessons, 'en');

    expect(sequence.map((item) => item.lesson.slug)).toEqual([
      'what-is-an-llm',
      'tokens-and-context-windows',
      'prompt-anatomy',
      'few-shot-prompting',
    ]);

    // First lesson of Module 0
    expect(sequence[0]?.previous).toBeNull();
    expect(sequence[0]?.module.slug).toBe('foundations');
    expect(sequence[0]?.next?.slug).toBe('tokens-and-context-windows');

    // Last lesson of Module 0 -> crosses into first lesson of Module 1
    expect(sequence[1]?.previous?.slug).toBe('what-is-an-llm');
    expect(sequence[1]?.module.slug).toBe('foundations');
    expect(sequence[1]?.next?.slug).toBe('prompt-anatomy');

    // First lesson of Module 1 -> crosses back into last lesson of Module 0
    expect(sequence[2]?.previous?.slug).toBe('tokens-and-context-windows');
    expect(sequence[2]?.module.slug).toBe('prompt-engineering');
    expect(sequence[2]?.next?.slug).toBe('few-shot-prompting');

    // Last lesson of last published module -> no next link
    expect(sequence[3]?.previous?.slug).toBe('prompt-anatomy');
    expect(sequence[3]?.module.slug).toBe('prompt-engineering');
    expect(sequence[3]?.next).toBeNull();
  });

  it('throws when a published lesson references a module number that does not exist', () => {
    const orphanLessons: RawCollectionEntry<LessonFrontmatter>[] = [
      {
        id: 'en/orphan-lesson',
        data: {
          module: 99,
          order: 1,
          title: 'Orphan Lesson',
          summary: 'References missing module 99.',
          published: true,
          readingTime: 5,
        },
      },
    ];

    expect(() => getCurriculumLessonSequence(modules, orphanLessons, 'en')).toThrow(
      /references unknown module 99/
    );
  });
});
