import type { PlaygroundErrorCategory } from '../../lib/playground/errors';
import type { UiStrings } from '../../lib/ui-strings';

export function Command({ children }: { children: string }) {
  return (
    <code className="mt-1 block overflow-x-auto rounded bg-canvas px-2 py-1 font-mono text-xs">
      {children}
    </code>
  );
}

export interface ErrorMessageProps {
  category: Exclude<PlaygroundErrorCategory, 'aborted'>;
  modelId: string;
  isOllama: boolean;
  ui: UiStrings;
  onUseHostedProvider: () => void;
}

/** Shows what went wrong by category; the provider's raw message is never displayed. */
export function ErrorMessage({
  category,
  modelId,
  isOllama,
  ui,
  onUseHostedProvider,
}: ErrorMessageProps) {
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
