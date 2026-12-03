import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import Playground from '../../src/components/Playground';
import { streamingModel } from '../helpers/mock-model';

describe('Playground', () => {
  it('runs the edited prompt with Ollama by default and streams the response', async () => {
    const modelFactory = vi.fn(() => streamingModel(['Hello', ', ', 'learner']));
    render(<Playground locale="en" initialPrompt="Say hi" modelFactory={modelFactory} />);

    expect(screen.getByLabelText('Provider')).toHaveValue('ollama');
    expect(screen.queryByLabelText('API key')).not.toBeInTheDocument();

    fireEvent.change(screen.getByLabelText('Prompt'), { target: { value: 'Greet the learner' } });
    fireEvent.click(screen.getByRole('button', { name: 'Run' }));

    await waitFor(() =>
      expect(screen.getByTestId('playground-response')).toHaveTextContent('Hello, learner')
    );
    expect(modelFactory).toHaveBeenCalledWith({
      providerId: 'ollama',
      modelId: 'llama3.2',
      apiKey: undefined,
    });
  });

  it('starts with the prompt the lesson provides', () => {
    render(<Playground locale="es" initialPrompt="Explica los tokens" modelFactory={vi.fn()} />);
    expect(screen.getByLabelText('Prompt')).toHaveValue('Explica los tokens');
    expect(screen.getByRole('button', { name: 'Ejecutar' })).toBeEnabled();
  });
});
