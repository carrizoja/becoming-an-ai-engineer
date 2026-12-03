import { useId, useLayoutEffect, useRef, useState } from 'react';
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
import { getUiStrings, type UiStrings } from '../lib/ui-strings';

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
  // The key input is uncontrolled: React would otherwise mirror the key into the
  // input's value attribute, where it shows up in the page HTML.
  const keyInputRef = useRef<HTMLInputElement | null>(null);

  useLayoutEffect(() => {
    if (keyInputRef.current) {
      keyInputRef.current.value = apiKey;
    }
    // Only when the provider changes: typing must not rewrite the field.
  }, [providerId]);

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
    if (keyInputRef.current) {
      keyInputRef.current.value = '';
    }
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
        <div className="mt-4">
          <div className="flex items-end gap-3">
            <label className="grid flex-1 gap-1 text-sm text-ink">
              {ui.playgroundApiKeyLabel}
              <input
                ref={keyInputRef}
                type="password"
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

function Command({ children }: { children: string }) {
  return (
    <code className="mt-1 block overflow-x-auto rounded bg-canvas px-2 py-1 font-mono text-xs">
      {children}
    </code>
  );
}

interface ErrorMessageProps {
  category: Exclude<PlaygroundErrorCategory, 'aborted'>;
  modelId: string;
  isOllama: boolean;
  ui: UiStrings;
  onUseHostedProvider: () => void;
}

/** Shows what went wrong by category; the provider's raw message is never displayed. */
function ErrorMessage({ category, modelId, isOllama, ui, onUseHostedProvider }: ErrorMessageProps) {
  const box = 'mt-4 rounded-md border border-line bg-canvas p-4 text-sm text-ink';

  if (category === 'ollama-unreachable') {
    return (
      <div role="alert" className={box}>
        <p className="font-semibold">{ui.ollamaUnreachable}</p>
        <ol className="mt-2 list-decimal space-y-2 pl-5">
          <li>
            {ui.ollamaStepStart}
            <Command>ollama serve</Command>
          </li>
          <li>
            {ui.ollamaStepPull}
            <Command>{`ollama pull ${modelId}`}</Command>
          </li>
          <li>
            {ui.ollamaStepOrigin}
            <Command>{`OLLAMA_ORIGINS=${window.location.origin} ollama serve`}</Command>
          </li>
          <li>{ui.ollamaStepBrowserPermission}</li>
        </ol>
        <button
          type="button"
          onClick={onUseHostedProvider}
          className="mt-3 rounded-md border border-line px-3 py-2 text-ink"
        >
          {ui.useHostedProvider}
        </button>
      </div>
    );
  }

  if (category === 'model-not-found' && isOllama) {
    return (
      <div role="alert" className={box}>
        <p>{ui.errorOllamaModelNotFound.replace('{model}', modelId)}</p>
        <Command>{`ollama pull ${modelId}`}</Command>
      </div>
    );
  }

  const messages: Record<Exclude<typeof category, 'ollama-unreachable'>, string> = {
    'invalid-key': ui.errorInvalidKey,
    'rate-limit': ui.errorRateLimit,
    'model-not-found': ui.errorModelNotFound.replace('{model}', modelId),
    network: ui.errorNetwork,
    'provider-error': ui.errorProvider,
  };

  return (
    <p role="alert" className={box}>
      {messages[category]}
    </p>
  );
}
