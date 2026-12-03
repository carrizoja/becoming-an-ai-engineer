import { streamText, type LanguageModel } from 'ai';

export interface RunPromptOptions {
  model: LanguageModel;
  prompt: string;
  onText: (text: string) => void;
  abortSignal?: AbortSignal;
}

/** Streams the model's answer to onText; rejects with the provider's error. */
export async function runPrompt({ model, prompt, onText, abortSignal }: RunPromptOptions) {
  const result = streamText({
    model,
    prompt,
    abortSignal,
    maxRetries: 0,
    // The SDK's default handler logs the raw error to the console, and provider
    // messages can echo the API key. Errors still reach the caller below.
    onError: () => {},
  });

  for await (const part of result.fullStream) {
    if (part.type === 'text-delta') {
      onText(part.text);
    } else if (part.type === 'error') {
      throw part.error;
    }
  }
}
