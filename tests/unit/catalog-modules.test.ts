import { describe, expect, it } from 'vitest';
import {
  getModulePath,
  getPublishedModules,
  type ModuleFrontmatter,
  type RawCollectionEntry,
} from '../../src/lib/catalog';

describe('getPublishedModules', () => {
  const sampleEntries: RawCollectionEntry<ModuleFrontmatter>[] = [
    {
      id: 'en/mu-prompt-engineering',
      data: {
        number: 1,
        title: 'Prompt Engineering',
        summary: 'Design structured prompts and evaluations.',
        published: true,
      },
    },
    {
      id: 'en/alpha-rag-systems',
      data: {
        number: 2,
        title: 'RAG Systems',
        summary: 'Unpublished module on retrieval.',
        published: false,
      },
    },
    {
      id: 'en/zeta-foundations',
      data: {
        number: 0,
        title: 'Foundations',
        summary: 'Core language model concepts.',
        published: true,
      },
    },
    {
      id: 'es/zeta-foundations',
      data: {
        number: 0,
        title: 'Fundamentos',
        summary: 'Conceptos fundamentales de modelos de lenguaje.',
        published: true,
      },
    },
  ];

  it('returns only published modules for the requested locale in ascending module number order', () => {
    const published = getPublishedModules(sampleEntries, 'en');

    expect(published.map((mod) => ({ number: mod.number, slug: mod.slug, title: mod.title }))).toEqual([
      { number: 0, slug: 'zeta-foundations', title: 'Foundations' },
      { number: 1, slug: 'mu-prompt-engineering', title: 'Prompt Engineering' },
    ]);
  });

  it('rejects duplicate published module numbers within the same locale', () => {
    const duplicateEntries: RawCollectionEntry<ModuleFrontmatter>[] = [
      {
        id: 'en/first-zero',
        data: { number: 0, title: 'First', summary: 'Summary A', published: true },
      },
      {
        id: 'en/second-zero',
        data: { number: 0, title: 'Second', summary: 'Summary B', published: true },
      },
    ];

    expect(() => getPublishedModules(duplicateEntries, 'en')).toThrow(/Duplicate module number 0/);
  });

  it('builds locale-aware module paths', () => {
    expect(getModulePath('foundations', 'en')).toBe('/modules/foundations');
    expect(getModulePath('foundations', 'es')).toBe('/es/modules/foundations');
  });
});
