import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import Playground from '../../src/components/Playground';
import { apiKeyStorageKey } from '../../src/lib/playground/key-store';
import { streamingModel } from '../helpers/mock-model';

const KEY = 'sk-test-1234567890';

function renderPlayground(modelFactory = vi.fn(() => streamingModel(['ok']))) {
  render(<Playground locale="en" initialPrompt="Hi" modelFactory={modelFactory} />);
  return modelFactory;
}

describe('Playground hosted providers and API keys', () => {
  beforeEach(() => {
    sessionStorage.clear();
    localStorage.clear();
  });

  it('asks for the provider key before running a hosted provider', async () => {
    const modelFactory = renderPlayground();

    fireEvent.change(screen.getByLabelText('Provider'), { target: { value: 'openai' } });

    expect(screen.getByLabelText('API key')).toHaveValue('');
    expect(screen.getByRole('button', { name: 'Run' })).toBeDisabled();
    expect(screen.getByLabelText('Model')).toHaveValue('gpt-4.1-mini');

    fireEvent.change(screen.getByLabelText('API key'), { target: { value: KEY } });
    fireEvent.click(screen.getByRole('button', { name: 'Run' }));

    await waitFor(() => expect(screen.getByTestId('playground-response')).toHaveTextContent('ok'));
    expect(modelFactory).toHaveBeenCalledWith({
      providerId: 'openai',
      modelId: 'gpt-4.1-mini',
      apiKey: KEY,
    });
  });

  it('keeps the key only in sessionStorage and says where it is kept', () => {
    renderPlayground();
    fireEvent.change(screen.getByLabelText('Provider'), { target: { value: 'anthropic' } });
    fireEvent.change(screen.getByLabelText('API key'), { target: { value: KEY } });

    expect(sessionStorage.getItem(apiKeyStorageKey('anthropic'))).toBe(KEY);
    expect(localStorage.length).toBe(0);
    expect(screen.getByTestId('playground-key-notice')).toHaveTextContent(
      'kept only in this browser tab'
    );
  });

  it('reuses the key within the session and asks again in a new session', () => {
    sessionStorage.setItem(apiKeyStorageKey('google'), KEY);
    renderPlayground();
    fireEvent.change(screen.getByLabelText('Provider'), { target: { value: 'google' } });
    expect(screen.getByLabelText('API key')).toHaveValue(KEY);
  });

  it('asks again after the session ends', () => {
    renderPlayground();
    fireEvent.change(screen.getByLabelText('Provider'), { target: { value: 'google' } });
    expect(screen.getByLabelText('API key')).toHaveValue('');
    expect(screen.getByRole('button', { name: 'Run' })).toBeDisabled();
  });

  it('clears the key immediately', () => {
    renderPlayground();
    fireEvent.change(screen.getByLabelText('Provider'), { target: { value: 'openai' } });
    fireEvent.change(screen.getByLabelText('API key'), { target: { value: KEY } });

    fireEvent.click(screen.getByRole('button', { name: 'Clear key' }));

    expect(sessionStorage.getItem(apiKeyStorageKey('openai'))).toBeNull();
    expect(screen.getByLabelText('API key')).toHaveValue('');
    expect(screen.getByRole('button', { name: 'Run' })).toBeDisabled();
  });

  it('still runs Ollama without any key', () => {
    renderPlayground();
    expect(screen.queryByLabelText('API key')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Run' })).toBeEnabled();
  });
});
