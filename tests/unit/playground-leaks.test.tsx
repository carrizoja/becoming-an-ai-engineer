import { fireEvent, render, screen } from '@testing-library/react';
import { APICallError } from 'ai';
import { afterEach, describe, expect, it, vi } from 'vitest';
import Playground from '../../src/components/Playground';
import { getContentSecurityPolicy } from '../../src/lib/playground/csp';
import { runPrompt } from '../../src/lib/playground/run-prompt';
import { failingModel, streamingModel } from '../helpers/mock-model';

const KEY = 'sk-probe-secret-0123456789';

describe('key leak regressions', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    sessionStorage.clear();
  });

  it('never logs a provider error that echoes the key', async () => {
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});
    const error = new APICallError({
      message: `Incorrect API key provided: ${KEY}`,
      url: 'https://api.openai.com/v1/responses',
      requestBodyValues: {},
      statusCode: 401,
    });

    await expect(
      runPrompt({ model: failingModel(error), prompt: 'Hi', onText: () => {} })
    ).rejects.toBe(error);
    expect(consoleError).not.toHaveBeenCalled();
  });

  it('keeps the typed key out of the page HTML', () => {
    render(
      <Playground locale="en" initialPrompt="Hi" modelFactory={() => streamingModel(['ok'])} />
    );
    fireEvent.change(screen.getByLabelText('Provider'), { target: { value: 'openai' } });
    fireEvent.change(screen.getByLabelText('API key'), { target: { value: KEY } });

    expect(screen.getByLabelText('API key')).toHaveValue(KEY);
    expect(document.body.innerHTML).not.toContain(KEY);
  });

  it('keeps a key restored from the session out of the page HTML', () => {
    sessionStorage.setItem('ai-engineer-course:playground:api-key:openai', KEY);
    render(
      <Playground locale="en" initialPrompt="Hi" modelFactory={() => streamingModel(['ok'])} />
    );
    fireEvent.change(screen.getByLabelText('Provider'), { target: { value: 'openai' } });

    expect(screen.getByLabelText('API key')).toHaveValue(KEY);
    expect(document.body.innerHTML).not.toContain(KEY);
  });

  it('restricts every request type, not only fetch', () => {
    const policy = getContentSecurityPolicy();
    for (const directive of [
      "default-src 'self'",
      "img-src 'self' data:",
      "form-action 'self'",
      "base-uri 'self'",
      "object-src 'none'",
      "connect-src 'self' http://localhost:11434",
    ]) {
      expect(policy).toContain(directive);
    }
  });
});
