import { cosineSimilarity, embed, embedMany, type EmbeddingModel } from 'ai';
import type { CorpusChunk } from './corpus';

/** Upper bound per embedding request, so indexing can report progress. */
const MAX_BATCH = 32;

export interface IndexEntry {
  chunk: CorpusChunk;
  vector: number[];
}

/** An in-memory index: exact search over every vector, which is instant at corpus size. */
export interface VectorIndex {
  model: EmbeddingModel;
  entries: IndexEntry[];
}

export interface SearchResult {
  rank: number;
  score: number;
  chunk: CorpusChunk;
}

export interface BuildOptions {
  onProgress?: (done: number, total: number) => void;
  abortSignal?: AbortSignal;
}

async function batchSize(model: EmbeddingModel): Promise<number> {
  const limit = typeof model === 'string' ? undefined : await model.maxEmbeddingsPerCall;
  return Math.min(limit ?? MAX_BATCH, MAX_BATCH);
}

export async function buildIndex(
  chunks: readonly CorpusChunk[],
  model: EmbeddingModel,
  { onProgress, abortSignal }: BuildOptions = {},
): Promise<VectorIndex> {
  const size = await batchSize(model);
  const entries: IndexEntry[] = [];
  for (let start = 0; start < chunks.length; start += size) {
    const batch = chunks.slice(start, start + size);
    const { embeddings } = await embedMany({
      model,
      values: batch.map((chunk) => chunk.text),
      maxRetries: 0,
      abortSignal,
    });
    batch.forEach((chunk, i) => entries.push({ chunk, vector: embeddings[i] }));
    onProgress?.(entries.length, chunks.length);
  }
  return { model, entries };
}

export function search(index: VectorIndex, vector: number[], k: number): SearchResult[] {
  return index.entries
    .map((entry) => ({
      chunk: entry.chunk,
      score: cosineSimilarity(vector, entry.vector),
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, k)
    .map((result, i) => ({ ...result, rank: i + 1 }));
}

/** Embeds the question with the index's own model, then searches. */
export async function retrieve(
  index: VectorIndex,
  question: string,
  k: number,
  abortSignal?: AbortSignal,
): Promise<SearchResult[]> {
  const { embedding } = await embed({
    model: index.model,
    value: question,
    maxRetries: 0,
    abortSignal,
  });
  return search(index, embedding, k);
}
