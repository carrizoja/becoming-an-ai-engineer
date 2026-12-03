import { describe, expect, it } from 'vitest';
import type { CorpusChunk } from '../../src/lib/rag/corpus';
import { RAG_PROVIDERS, getEmbeddingModelId } from '../../src/lib/rag/embeddings';
import { buildIndex, retrieve, search } from '../../src/lib/rag/vector-index';
import { mockEmbeddingModel } from '../helpers/mock-model';

const chunk = (id: string, text: string): CorpusChunk => ({
  id,
  lesson: 'lesson',
  lessonTitle: 'Lesson',
  heading: 'Heading',
  text,
});

const CHUNKS = [chunk('a', 'alpha'), chunk('b', 'beta'), chunk('c', 'gamma'), chunk('d', 'delta')];
const VECTORS: Record<string, number[]> = {
  alpha: [1, 0, 0],
  beta: [0.8, 0.6, 0],
  gamma: [0, 1, 0],
  delta: [0, 0, 1],
  'question about alpha': [0.9, 0.1, 0],
};

describe('RAG providers', () => {
  it('offers only providers with an embeddings API, Ollama first', () => {
    expect(RAG_PROVIDERS.map((provider) => provider.id)).toEqual(['ollama', 'openai', 'google']);
  });

  it('uses each provider’s embedding model', () => {
    expect(getEmbeddingModelId('ollama')).toBe('nomic-embed-text');
    expect(getEmbeddingModelId('openai')).toBe('text-embedding-3-small');
    expect(getEmbeddingModelId('google')).toBe('text-embedding-004');
  });
});

describe('vector index', () => {
  it('embeds every chunk in batches and reports progress up to the total', async () => {
    const model = mockEmbeddingModel(VECTORS, { maxEmbeddingsPerCall: 2 });
    const progress: number[] = [];

    const index = await buildIndex(CHUNKS, model, {
      onProgress: (done) => progress.push(done),
    });

    expect(index.entries.map((entry) => entry.chunk.id)).toEqual(['a', 'b', 'c', 'd']);
    expect(model.doEmbedCalls.length).toBe(2);
    expect(progress).toEqual([2, 4]);
  });

  it('returns the k closest chunks in descending score order with ranks', async () => {
    const index = await buildIndex(CHUNKS, mockEmbeddingModel(VECTORS));

    const results = search(index, [0.9, 0.1, 0], 3);

    expect(results.map((result) => result.chunk.id)).toEqual(['a', 'b', 'c']);
    expect(results.map((result) => result.rank)).toEqual([1, 2, 3]);
    expect(results[0].score).toBeGreaterThan(results[1].score);
    expect(results[1].score).toBeGreaterThan(results[2].score);
  });

  it('never returns more chunks than the index holds', async () => {
    const index = await buildIndex(CHUNKS, mockEmbeddingModel(VECTORS));

    expect(search(index, [1, 0, 0], 10)).toHaveLength(4);
  });

  it('embeds the question with the same model the index was built with', async () => {
    const model = mockEmbeddingModel(VECTORS);
    const index = await buildIndex(CHUNKS, model);

    const results = await retrieve(index, 'question about alpha', 1);

    expect(results.map((result) => result.chunk.id)).toEqual(['a']);
    expect(model.doEmbedCalls.at(-1)?.values).toEqual(['question about alpha']);
  });
});
