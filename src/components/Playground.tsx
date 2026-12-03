import { useId, useRef, useState } from 'react';
import type { Locale } from '../lib/catalog';
import {
  createModel,
  DEFAULT_PROVIDER_ID,
  getProvider,
  PROVIDERS,
  type ModelFactory,
  type ProviderId,
} from '../lib/playground/providers';
import { classifyError, type PlaygroundErrorCategory } from '../lib/playground/errors';
import { clearApiKey, loadApiKey, saveApiKey } from '../lib/playground/key-store';
import { runPrompt } from '../lib/playground/run-prompt';
import { getUiStrings } from '../lib/ui-strings';
import { ApiKeyField } from './playground/ApiKeyField';
import { ErrorMessage } from './playground/PlaygroundError';

export interface PlaygroundProps {
  locale: Locale;
  initialPrompt?: string;
  /** Test seam: replaces the real provider clients. */
  modelFactory?: ModelFactory;
}

export default function Playground({
  locale,
  initialPrompt = '',
  modelFactory = createModel,
}: PlaygroundProps) {
  const ui = getUiStrings(locale);
  const id = useId();
  const [providerId, setProviderId] = useState<ProviderId>(DEFAULT_PROVIDER_ID);
  const [modelId, setModelId] = useState(getProvider(DEFAULT_PROVIDER_ID).defaultModel);
  const [apiKey, setApiKey] = useState('');
  const [prompt, setPrompt] = useState(initialPrompt);
  const provider = getProvider(providerId);
  const [response, setResponse] = useState('');
  const [running, setRunning] = useState(false);
  const [failure, setFailure] = useState<{
    category: Exclude<PlaygroundErrorCategory, 'aborted'>;
    modelId: string;
    isOllama: boolean;
  } | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const selectProvider = (next: ProviderId) => {
    setProviderId(next);
    setFailure(null);
    setModelId(getProvider(next).defaultModel);
    setApiKey(getProvider(next).requiresKey ? loadApiKey(next) : '');
  };

  const updateApiKey = (value: string) => {
    setApiKey(value);
    saveApiKey(providerId, value);
  };

  const removeApiKey = () => {
    clearApiKey(providerId);
    setApiKey('');
  };

  const missingKey = provider.requiresKey && apiKey.trim() === '';

  const run = async () => {
    const controller = new AbortController();
    abortRef.current = controller;
    setResponse('');
    setFailure(null);
    setRunning(true);
    try {
      await runPrompt({
        model: modelFactory({
          providerId,
          modelId,
          apiKey: provider.requiresKey ? apiKey.trim() : undefined,
        }),
        prompt,
        abortSignal: controller.signal,
        onText: (text) => setResponse((current) => current + text),
      });
    } catch (error) {
      const category = classifyError(error, providerId);
      if (category !== 'aborted') {
        setFailure({ category, modelId, isOllama: providerId === 'ollama' });
      }
    } finally {
      setRunning(false);
      abortRef.current = null;
    }
  };

  return (
    <section
      data-testid="playground"
      aria-labelledby={`${id}-heading`}
      className="mt-10 max-w-2xl rounded-md border border-line bg-surface p-4 sm:p-6"
    >
      <h2 id={`${id}-heading`} className="font-display text-xl font-semibold text-ink">
        {ui.playgroundHeading}
      </h2>

      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <label className="grid gap-1 text-sm text-ink">
          {ui.playgroundProviderLabel}
          <select
            value={providerId}
            onChange={(event) => selectProvider(event.target.value as ProviderId)}
            disabled={running}
            className="rounded-md border border-line bg-canvas p-2"
          >
            {PROVIDERS.map((option) => (
              <option key={option.id} value={option.id}>
                {option.label}
              </option>
            ))}
          </select>
        </label>
        <label className="grid gap-1 text-sm text-ink">
          {ui.playgroundModelLabel}
          <input
            value={modelId}
            onChange={(event) => setModelId(event.target.value)}
            disabled={running}
            spellCheck={false}
            className="rounded-md border border-line bg-canvas p-2 font-mono"
          />
        </label>
      </div>

      {provider.requiresKey && (
        <ApiKeyField
          providerId={providerId}
          providerLabel={provider.label}
          apiKey={apiKey}
          onChange={updateApiKey}
          onClear={removeApiKey}
          disabled={running}
          ui={ui}
        />
      )}

      <label className="mt-4 grid gap-1 text-sm text-ink">
        {ui.playgroundPromptLabel}
        <textarea
          value={prompt}
          onChange={(event) => setPrompt(event.target.value)}
          rows={5}
          className="rounded-md border border-line bg-canvas p-2 font-mono"
        />
      </label>

      <div className="mt-4 flex gap-3">
        <button
          type="button"
          onClick={run}
          disabled={running || missingKey || prompt.trim() === '' || modelId.trim() === ''}
          className="rounded-md bg-accent px-4 py-2 font-semibold text-canvas disabled:opacity-50"
        >
          {running ? ui.playgroundRunning : ui.playgroundRun}
        </button>
        {running && (
          <button
            type="button"
            onClick={() => abortRef.current?.abort()}
            className="rounded-md border border-line px-4 py-2 text-ink"
          >
            {ui.playgroundStop}
          </button>
        )}
      </div>

      {failure && (
        <ErrorMessage
          category={failure.category}
          modelId={failure.modelId}
          isOllama={failure.isOllama}
          ui={ui}
          onUseHostedProvider={() => selectProvider('openai')}
        />
      )}

      <h3 className="mt-6 text-sm font-semibold text-ink">{ui.playgroundResponseLabel}</h3>
      <output
        data-testid="playground-response"
        aria-live="polite"
        className="mt-2 block min-h-20 whitespace-pre-wrap rounded-md bg-terminal p-4 font-mono text-sm text-terminal-ink"
      >
        {response}
      </output>
    </section>
  );
}
