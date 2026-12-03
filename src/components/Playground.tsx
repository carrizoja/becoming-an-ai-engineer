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
import { clearApiKey, loadApiKey, saveApiKey } from '../lib/playground/key-store';
import { runPrompt } from '../lib/playground/run-prompt';
import { getUiStrings } from '../lib/ui-strings';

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
  const abortRef = useRef<AbortController | null>(null);

  const selectProvider = (next: ProviderId) => {
    setProviderId(next);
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
    } finally {
      setRunning(false);
      abortRef.current = null;
    }
  };

  return (
    <section
      data-testid="playground"
      aria-labelledby={`${id}-heading`}
      className="mt-10 max-w-2xl rounded-md border border-line bg-surface p-6"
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
        <div className="mt-4">
          <div className="flex items-end gap-3">
            <label className="grid flex-1 gap-1 text-sm text-ink">
              {ui.playgroundApiKeyLabel}
              <input
                type="password"
                value={apiKey}
                onChange={(event) => updateApiKey(event.target.value)}
                autoComplete="off"
                spellCheck={false}
                disabled={running}
                className="rounded-md border border-line bg-canvas p-2 font-mono"
              />
            </label>
            <button
              type="button"
              onClick={removeApiKey}
              disabled={running || apiKey === ''}
              className="rounded-md border border-line px-3 py-2 text-sm text-ink disabled:opacity-50"
            >
              {ui.playgroundClearKey}
            </button>
          </div>
          <p data-testid="playground-key-notice" className="mt-2 text-sm text-muted">
            {ui.playgroundKeyNotice.replace('{provider}', provider.label)}
          </p>
        </div>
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

      <h3 className="mt-6 text-sm font-semibold text-ink">{ui.playgroundResponseLabel}</h3>
      <output
        data-testid="playground-response"
        aria-live="polite"
        className="mt-2 block min-h-16 whitespace-pre-wrap rounded-md border border-line bg-canvas p-3 font-mono text-sm text-ink"
      >
        {response}
      </output>
    </section>
  );
}
