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
  const [prompt, setPrompt] = useState(initialPrompt);
  const [response, setResponse] = useState('');
  const [running, setRunning] = useState(false);
  const abortRef = useRef<AbortController | null>(null);

  const selectProvider = (next: ProviderId) => {
    setProviderId(next);
    setModelId(getProvider(next).defaultModel);
  };

  const run = async () => {
    const controller = new AbortController();
    abortRef.current = controller;
    setResponse('');
    setRunning(true);
    try {
      await runPrompt({
        model: modelFactory({ providerId, modelId, apiKey: undefined }),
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
            {PROVIDERS.filter((provider) => !provider.requiresKey).map((provider) => (
              <option key={provider.id} value={provider.id}>
                {provider.label}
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
          disabled={running || prompt.trim() === '' || modelId.trim() === ''}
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
