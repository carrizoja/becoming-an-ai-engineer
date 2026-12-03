import { useLayoutEffect, useRef } from 'react';
import type { UiStrings } from '../../lib/ui-strings';

export interface ApiKeyFieldProps {
  /** Changing provider reloads the field from `apiKey`; typing never rewrites it. */
  providerId: string;
  providerLabel: string;
  apiKey: string;
  onChange: (value: string) => void;
  onClear: () => void;
  disabled: boolean;
  ui: UiStrings;
}

/**
 * Password field for the learner's key. It is uncontrolled: React would
 * otherwise mirror the key into the input's value attribute, where it shows up
 * in the page HTML.
 */
export function ApiKeyField({
  providerId,
  providerLabel,
  apiKey,
  onChange,
  onClear,
  disabled,
  ui,
}: ApiKeyFieldProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);

  useLayoutEffect(() => {
    if (inputRef.current) {
      inputRef.current.value = apiKey;
    }
    // Only when the provider changes: typing must not rewrite the field.
  }, [providerId]);

  const clear = () => {
    onClear();
    if (inputRef.current) {
      inputRef.current.value = '';
    }
  };

  return (
    <div className="mt-4">
      <div className="flex items-end gap-3">
        <label className="grid flex-1 gap-1 text-sm text-ink">
          {ui.playgroundApiKeyLabel}
          <input
            ref={inputRef}
            type="password"
            onChange={(event) => onChange(event.target.value)}
            autoComplete="off"
            spellCheck={false}
            disabled={disabled}
            className="rounded-md border border-line bg-canvas p-2 font-mono"
          />
        </label>
        <button
          type="button"
          onClick={clear}
          disabled={disabled || apiKey === ''}
          className="rounded-md border border-line px-3 py-2 text-sm text-ink disabled:opacity-50"
        >
          {ui.playgroundClearKey}
        </button>
      </div>
      <p data-testid="playground-key-notice" className="mt-2 text-sm text-muted">
        {ui.playgroundKeyNotice.replace('{provider}', providerLabel)}
      </p>
    </div>
  );
}
