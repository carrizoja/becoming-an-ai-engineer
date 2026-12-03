import { fireEvent, render, screen } from '@testing-library/react';
import { APICallError } from 'ai';
import { beforeEach, describe, expect, it } from 'vitest';
import Playground from '../../src/components/Playground';
import { classifyError } from '../../src/lib/playground/errors';
import { failingModel } from '../helpers/mock-model';

const KEY = 'sk-live-should-never-be-shown-42';

const apiError = (statusCode?: number) =>
  new APICallError({
    message: `Incorrect API key provided: ${KEY}`,
    url: 'https://api.openai.com/v1/responses',
    requestBodyValues: {},
    statusCode,
  });

describe('classifyError', () => {
  it.each([
    [401, 'invalid-key'],
    [403, 'invalid-key'],
    [429, 'rate-limit'],
    [404, 'model-not-found'],
    [500, 'provider-error'],
  ] as const)('maps HTTP %i from a hosted provider to %s', (status, category) => {
    expect(classifyError(apiError(status), 'openai')).toBe(category);
  });

  it('maps a failed connection to network for hosted providers', () => {
    expect(classifyError(new TypeError('Failed to fetch'), 'openai')).toBe('network');
    expect(classifyError(apiError(undefined), 'anthropic')).toBe('network');
  });

  it('maps a failed or rejected Ollama connection to ollama-unreachable', () => {
    expect(classifyError(new TypeError('Failed to fetch'), 'ollama')).toBe('ollama-unreachable');
    expect(classifyError(apiError(403), 'ollama')).toBe('ollama-unreachable');
    expect(classifyError(apiError(404), 'ollama')).toBe('model-not-found');
  });

  it('treats a user stop as aborted', () => {
    expect(classifyError(new DOMException('The operation was aborted.', 'AbortError'), 'openai')).toBe(
      'aborted'
    );
  });
});

async function runWith(error: unknown, provider: 'ollama' | 'openai') {
  render(<Playground locale="en" initialPrompt="Hi" modelFactory={() => failingModel(error)} />);
  if (provider === 'openai') {
    fireEvent.change(screen.getByLabelText('Provider'), { target: { value: 'openai' } });
    fireEvent.change(screen.getByLabelText('API key'), { target: { value: KEY } });
  }
  fireEvent.click(screen.getByRole('button', { name: 'Run' }));
  return screen.findByRole('alert');
}

describe('Playground error messages', () => {
  beforeEach(() => sessionStorage.clear());

  it.each([
    [401, 'The provider rejected your API key.'],
    [429, 'The provider is rate limiting your requests.'],
    [404, 'The provider does not know model "gpt-4.1-mini".'],
  ])('explains HTTP %i without exposing the key', async (status, message) => {
    const alert = await runWith(apiError(status), 'openai');
    expect(alert).toHaveTextContent(message);
    expect(document.body.textContent).not.toContain(KEY);
  });

  it('explains a network failure for a hosted provider', async () => {
    const alert = await runWith(new TypeError('Failed to fetch'), 'openai');
    expect(alert).toHaveTextContent('Could not reach the provider.');
  });

  it('shows Ollama setup steps and offers a hosted provider when Ollama is unreachable', async () => {
    const alert = await runWith(new TypeError('Failed to fetch'), 'ollama');

    expect(alert).toHaveTextContent('Could not reach Ollama on this computer.');
    expect(alert).toHaveTextContent('ollama serve');
    expect(alert).toHaveTextContent('ollama pull llama3.2');
    expect(alert).toHaveTextContent(`OLLAMA_ORIGINS=${window.location.origin}`);
    expect(alert).toHaveTextContent('If your browser asks to let this site access devices on your local network, choose Allow.');

    fireEvent.click(screen.getByRole('button', { name: 'Use a hosted provider with my own key' }));
    expect(screen.getByLabelText('Provider')).toHaveValue('openai');
    expect(screen.getByLabelText('API key')).toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('suggests pulling the model when Ollama does not have it', async () => {
    const alert = await runWith(apiError(404), 'ollama');
    expect(alert).toHaveTextContent('ollama pull llama3.2');
  });
});
