import { createAnthropic } from '@ai-sdk/anthropic';
import { createGoogleGenerativeAI } from '@ai-sdk/google';
import { createOpenAI } from '@ai-sdk/openai';
import { createOpenAICompatible } from '@ai-sdk/openai-compatible';
import type { LanguageModel } from 'ai';

export type ProviderId = 'ollama' | 'openai' | 'anthropic' | 'google';

export interface ProviderDefinition {
  id: ProviderId;
  label: string;
  defaultModel: string;
  requiresKey: boolean;
  /** Origin the browser talks to; the Content Security Policy allows exactly these. */
  apiOrigin: string;
}

export const OLLAMA_BASE_URL = 'http://localhost:11434/v1';

export const PROVIDERS: readonly ProviderDefinition[] = [
  {
    id: 'ollama',
    label: 'Ollama (local, free)',
    defaultModel: 'llama3.2',
    requiresKey: false,
    apiOrigin: 'http://localhost:11434',
  },
  {
    id: 'openai',
    label: 'OpenAI',
    defaultModel: 'gpt-4.1-mini',
    requiresKey: true,
    apiOrigin: 'https://api.openai.com',
  },
  {
    id: 'anthropic',
    label: 'Anthropic',
    defaultModel: 'claude-haiku-5-5',
    requiresKey: true,
    apiOrigin: 'https://api.anthropic.com',
  },
  {
    id: 'google',
    label: 'Google Gemini',
    defaultModel: 'gemini-2.5-flash',
    requiresKey: true,
    apiOrigin: 'https://generativelanguage.googleapis.com',
  },
];

export const DEFAULT_PROVIDER_ID: ProviderId = 'ollama';

export function getProvider(id: ProviderId): ProviderDefinition {
  const provider = PROVIDERS.find((candidate) => candidate.id === id);
  if (!provider) {
    throw new Error(`Unknown provider "${id}".`);
  }
  return provider;
}

export interface ModelRequest {
  providerId: ProviderId;
  modelId: string;
  apiKey: string | undefined;
}

export type ModelFactory = (request: ModelRequest) => LanguageModel;

/** Builds a browser-side model client. The key goes only to the chosen provider. */
export const createModel: ModelFactory = ({ providerId, modelId, apiKey }) => {
  switch (providerId) {
    case 'ollama':
      return createOpenAICompatible({ name: 'ollama', baseURL: OLLAMA_BASE_URL })(modelId);
    case 'openai':
      return createOpenAI({ apiKey })(modelId);
    case 'anthropic':
      return createAnthropic({
        apiKey,
        headers: { 'anthropic-dangerous-direct-browser-access': 'true' },
      })(modelId);
    case 'google':
      return createGoogleGenerativeAI({ apiKey })(modelId);
  }
};
