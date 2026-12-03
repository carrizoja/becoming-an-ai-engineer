import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { APICallError } from 'ai';
import { MockEmbeddingModelV4 } from 'ai/test';
import { afterEach, describe, expect, it } from 'vitest';
import RagPlayground from '../../src/components/RagPlayground';
import type { CorpusChunk } from '../../src/lib/rag/corpus';
import { mockEmbeddingModel, streamingModel } from '../helpers/mock-model';

const chunk = (id: string, lessonTitle: string, text: string): CorpusChunk => ({
  id,
  lesson: lessonTitle.toLowerCase(),
  lessonTitle,
  heading: `${lessonTitle} heading`,
  text,
});

const CORPUS = [
  chunk('a', 'Tokens', 'Tokens are pieces of text.'),
  chunk('b', 'Tokens', 'Context windows hold tokens.'),
  chunk('c', 'Embeddings', 'Embeddings are vectors.'),
  chunk('d', 'Embeddings', 'Cosine similarity compares vectors.'),
];

const VECTORS: Record<string, number[]> = {
  'Tokens are pieces of text.': [1, 0, 0],
  'Context windows hold tokens.': [0.8, 0.6, 0],
  'Embeddings are vectors.': [0, 1, 0],
  'Cosine similarity compares vectors.': [0, 0, 1],
  'What is a token?': [0.9, 0.1, 0],
};

interface Setup {
  answer?: string[];
  embeddingModel?: MockEmbeddingModelV4;
}

function setup({ answer = ['Tokens are pieces of text [1].'], embeddingModel }: Setup = {}) {
  render(
    <RagPlayground
      locale="en"
      initialQuestion="What is a token?"
      loadCorpus={async () => CORPUS}
      embeddingModelFactory={() => embeddingModel ?? mockEmbeddingModel(VECTORS)}
      modelFactory={() => streamingModel(answer)}
    />,
  );
}

async function buildIndex() {
  fireEvent.click(screen.getByRole('button', { name: 'Build index' }));
  await screen.findByText('4 chunks indexed from 2 lessons.');
}

async function ask(k = '3') {
  fireEvent.change(screen.getByLabelText('Chunks to retrieve'), {
    target: { value: k },
  });
  fireEvent.click(screen.getByRole('button', { name: 'Ask' }));
  await waitFor(() => expect(screen.getByRole('button', { name: 'Ask' })).toBeEnabled());
}

const chunkItems = () => within(screen.getByTestId('rag-retrieved')).getAllByRole('listitem');

describe('RAG playground', () => {
  afterEach(() => sessionStorage.clear());

  it('starts on local Ollama without a key field and does not offer Anthropic', () => {
    setup();
    const provider = screen.getByLabelText('Provider') as HTMLSelectElement;

    expect(provider.value).toBe('ollama');
    expect(screen.queryByLabelText('API key')).toBeNull();
    expect([...provider.options].map((option) => option.value)).not.toContain('anthropic');
    expect(screen.getByText(/so Anthropic is not available here/)).toBeInTheDocument();
  });

  it('reports the chunk count and the source lessons once indexed', async () => {
    setup();
    await buildIndex();

    const sources = within(screen.getByTestId('rag-sources')).getAllByRole('listitem');
    expect(sources.map((item) => item.textContent)).toEqual(['Tokens', 'Embeddings']);
  });

  it('reports progress while indexing', async () => {
    let release: () => void = () => {};
    const gate = new Promise<void>((resolve) => (release = resolve));
    let calls = 0;
    setup({
      embeddingModel: new MockEmbeddingModelV4({
        maxEmbeddingsPerCall: 2,
        doEmbed: async ({ values }) => {
          calls += 1;
          if (calls === 2) await gate;
          return { embeddings: values.map((value) => VECTORS[value]), warnings: [] };
        },
      }),
    });
    fireEvent.click(screen.getByRole('button', { name: 'Build index' }));

    await screen.findByText('Indexing 2 of 4 chunks…');
    release();
    await screen.findByText('4 chunks indexed from 2 lessons.');
  });

  it('shows exactly k chunks from highest to lowest score, with score, source, and text', async () => {
    setup();
    await buildIndex();
    await ask('3');

    const items = chunkItems();
    expect(items).toHaveLength(3);
    expect(items[0]).toHaveTextContent('Tokens are pieces of text.');
    expect(items[0]).toHaveTextContent('Tokens · Tokens heading');
    expect(items[1]).toHaveTextContent('Context windows hold tokens.');
    const scores = items.map((item) => Number(within(item).getByTestId('rag-score').textContent));
    expect(scores[0]).toBeGreaterThan(scores[1]);
    expect(scores[1]).toBeGreaterThan(scores[2]);
  });

  it('marks citations in the answer and highlights the cited chunks', async () => {
    setup({ answer: ['Tokens are text [1]. ', 'They fill windows [3].'] });
    await buildIndex();
    await ask('3');

    const answer = screen.getByTestId('rag-answer');
    expect(within(answer).getByTestId('rag-citation-1')).toHaveTextContent('1');
    expect(within(answer).getByTestId('rag-citation-3')).toHaveTextContent('3');
    expect(chunkItems().map((item) => item.dataset.cited)).toEqual(['true', 'false', 'true']);
  });

  it('shows a message instead of an answer when the sources do not contain it', async () => {
    setup({ answer: ['NOT_IN_SOURCES'] });
    await buildIndex();
    await ask();

    expect(screen.getByTestId('rag-answer')).toHaveTextContent(
      'The sources do not contain the answer to this question.',
    );
    expect(screen.getByTestId('rag-answer')).not.toHaveTextContent('NOT_IN_SOURCES');
  });

  it('says so when the model cites nothing', async () => {
    setup({ answer: ['Tokens are text.'] });
    await buildIndex();
    await ask();

    expect(screen.getByText(/did not cite any source/)).toBeInTheDocument();
  });

  it('discards the index when the provider changes', async () => {
    setup();
    await buildIndex();
    fireEvent.change(screen.getByLabelText('Provider'), {
      target: { value: 'openai' },
    });

    expect(screen.getByText(/the index was discarded/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Ask' })).toBeDisabled();
    expect(screen.queryByText('4 chunks indexed from 2 lessons.')).toBeNull();
  });

  it('names a missing Ollama embedding model with the command to download it', async () => {
    const missing = new APICallError({
      message: 'model "nomic-embed-text" not found',
      url: 'http://localhost:11434/v1/embeddings',
      requestBodyValues: {},
      statusCode: 404,
    });
    setup({
      embeddingModel: new MockEmbeddingModelV4({
        doEmbed: async () => {
          throw missing;
        },
      }),
    });
    fireEvent.click(screen.getByRole('button', { name: 'Build index' }));

    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent('nomic-embed-text');
    expect(alert).toHaveTextContent('ollama pull nomic-embed-text');
  });

  it('shows the Ollama setup guidance when Ollama cannot be reached', async () => {
    setup({
      embeddingModel: new MockEmbeddingModelV4({
        doEmbed: async () => {
          throw new TypeError('Failed to fetch');
        },
      }),
    });
    fireEvent.click(screen.getByRole('button', { name: 'Build index' }));

    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent('ollama serve');
    expect(alert).toHaveTextContent(`OLLAMA_ORIGINS=${window.location.origin}`);
  });
});
