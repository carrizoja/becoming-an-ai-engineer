import { createGoogleGenerativeAI } from '@ai-sdk/google';
import { createOpenAI } from '@ai-sdk/openai';
import { createOpenAICompatible } from '@ai-sdk/openai-compatible';
import type { EmbeddingModel } from 'ai';
import { OLLAMA_BASE_URL, PROVIDERS, type ProviderDefinition } from '../playground/providers';

/** Providers with an embeddings API. Anthropic has none, so it is not offered. */
export type RagProviderId = 'ollama' | 'openai' | 'google';

const EMBEDDING_MODELS: Record<RagProviderId, string> = {
  ollama: 'nomic-embed-text',
  openai: 'text-embedding-3-small',
  google: 'text-embedding-004',
};

export const RAG_PROVIDERS: readonly (ProviderDefinition & {
  id: RagProviderId;
})[] = PROVIDERS.filter(
  (provider): provider is ProviderDefinition & { id: RagProviderId } =>
    provider.id in EMBEDDING_MODELS,
);

export function getEmbeddingModelId(providerId: RagProviderId): string {
  return EMBEDDING_MODELS[providerId];
}

export interface EmbeddingRequest {
  providerId: RagProviderId;
  apiKey: string | undefined;
}

export type EmbeddingModelFactory = (request: EmbeddingRequest) => EmbeddingModel;

/** Builds a browser-side embedding client. The key goes only to the chosen provider. */
export const createEmbeddingModel: EmbeddingModelFactory = ({ providerId, apiKey }) => {
  const modelId = getEmbeddingModelId(providerId);
  switch (providerId) {
    case 'ollama':
      return createOpenAICompatible({
        name: 'ollama',
        baseURL: OLLAMA_BASE_URL,
      }).embeddingModel(modelId);
    case 'openai':
      return createOpenAI({ apiKey }).embeddingModel(modelId);
    case 'google':
      return createGoogleGenerativeAI({ apiKey }).embeddingModel(modelId);
  }
};
