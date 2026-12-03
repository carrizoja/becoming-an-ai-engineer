import { MockEmbeddingModelV4, MockLanguageModelV4, simulateReadableStream } from 'ai/test';

const usage = {
  inputTokens: { total: 3, noCache: 3, cacheRead: undefined, cacheWrite: undefined },
  outputTokens: { total: 2, text: 2, reasoning: undefined },
};

/** A model that streams the given text chunks, as a provider would. */
export function streamingModel(chunks: string[]): MockLanguageModelV4 {
  return new MockLanguageModelV4({
    doStream: async () => ({
      stream: simulateReadableStream({
        chunks: [
          { type: 'text-start' as const, id: 't1' },
          ...chunks.map((delta) => ({ type: 'text-delta' as const, id: 't1', delta })),
          { type: 'text-end' as const, id: 't1' },
          {
            type: 'finish' as const,
            finishReason: { unified: 'stop' as const, raw: 'stop' },
            usage,
          },
        ],
      }),
    }),
  });
}

/** A model whose request fails before streaming starts. */
export function failingModel(error: unknown): MockLanguageModelV4 {
  return new MockLanguageModelV4({
    doStream: async () => {
      throw error;
    },
  });
}

/**
 * An embedding model that maps each text to a fixed vector via `vectors`
 * (by exact text) and records every call, so tests can check batching.
 */
export function mockEmbeddingModel(
  vectors: Record<string, number[]>,
  { maxEmbeddingsPerCall = 2 }: { maxEmbeddingsPerCall?: number } = {}
): MockEmbeddingModelV4 {
  return new MockEmbeddingModelV4({
    maxEmbeddingsPerCall,
    doEmbed: async ({ values }) => ({
      embeddings: values.map((value) => {
        const vector = vectors[value];
        if (!vector) throw new Error(`No mock vector for "${value}"`);
        return vector;
      }),
      warnings: [],
    }),
  });
}
