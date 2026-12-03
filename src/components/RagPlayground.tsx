import { useId, useRef, useState } from 'react';
import { withBase, type Locale } from '../lib/catalog';
import { classifyError, type PlaygroundErrorCategory } from '../lib/playground/errors';
import { clearApiKey, loadApiKey, saveApiKey } from '../lib/playground/key-store';
import { createModel, getProvider, type ModelFactory } from '../lib/playground/providers';
import { runPrompt } from '../lib/playground/run-prompt';
import { buildCitationPrompt, parseAnswer, type ParsedAnswer } from '../lib/rag/answer';
import type { CorpusChunk } from '../lib/rag/corpus';
import {
  createEmbeddingModel,
  getEmbeddingModelId,
  RAG_PROVIDERS,
  type EmbeddingModelFactory,
  type RagProviderId,
} from '../lib/rag/embeddings';
import { buildIndex, retrieve, type SearchResult, type VectorIndex } from '../lib/rag/vector-index';
import { getUiStrings } from '../lib/ui-strings';
import { ApiKeyField } from './playground/ApiKeyField';
import { ErrorMessage } from './playground/PlaygroundError';

const K_OPTIONS = [1, 2, 3, 4, 5, 6, 8];
const DEFAULT_K = 4;

async function fetchCorpus(): Promise<CorpusChunk[]> {
  const response = await fetch(withBase('/rag/corpus.json'));
  if (!response.ok) {
    throw new Error(`Corpus request failed with status ${response.status}`);
  }
  return response.json();
}

export interface RagPlaygroundProps {
  locale: Locale;
  initialQuestion?: string;
  /** Test seams: replace the corpus download and the real provider clients. */
  loadCorpus?: () => Promise<CorpusChunk[]>;
  embeddingModelFactory?: EmbeddingModelFactory;
  modelFactory?: ModelFactory;
}

type Failure = {
  category: Exclude<PlaygroundErrorCategory, 'aborted'>;
  modelId: string;
  isOllama: boolean;
};

export default function RagPlayground({
  locale,
  initialQuestion = '',
  loadCorpus = fetchCorpus,
  embeddingModelFactory = createEmbeddingModel,
  modelFactory = createModel,
}: RagPlaygroundProps) {
  const ui = getUiStrings(locale);
  const id = useId();
  const [providerId, setProviderId] = useState<RagProviderId>('ollama');
  const provider = getProvider(providerId);
  const [apiKey, setApiKey] = useState('');
  const [index, setIndex] = useState<VectorIndex | null>(null);
  const [progress, setProgress] = useState<{
    done: number;
    total: number;
  } | null>(null);
  const [discarded, setDiscarded] = useState(false);
  const [question, setQuestion] = useState(initialQuestion);
  const [k, setK] = useState(DEFAULT_K);
  const [results, setResults] = useState<SearchResult[]>([]);
  const [answerText, setAnswerText] = useState('');
  const [answer, setAnswer] = useState<ParsedAnswer | null>(null);
  const [busy, setBusy] = useState<'indexing' | 'asking' | null>(null);
  const [failure, setFailure] = useState<Failure | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const missingKey = provider.requiresKey && apiKey.trim() === '';
  const key = provider.requiresKey ? apiKey.trim() : undefined;

  const resetResults = () => {
    setResults([]);
    setAnswerText('');
    setAnswer(null);
  };

  const selectProvider = (next: RagProviderId) => {
    setProviderId(next);
    setApiKey(getProvider(next).requiresKey ? loadApiKey(next) : '');
    setFailure(null);
    resetResults();
    if (index) {
      setIndex(null);
      setDiscarded(true);
    }
  };

  const fail = (error: unknown, modelId: string) => {
    const category = classifyError(error, providerId);
    if (category !== 'aborted') {
      setFailure({ category, modelId, isOllama: providerId === 'ollama' });
    }
  };

  const startIndexing = async () => {
    const controller = new AbortController();
    abortRef.current = controller;
    setBusy('indexing');
    setFailure(null);
    setDiscarded(false);
    resetResults();
    try {
      const corpus = await loadCorpus();
      setProgress({ done: 0, total: corpus.length });
      const built = await buildIndex(corpus, embeddingModelFactory({ providerId, apiKey: key }), {
        abortSignal: controller.signal,
        onProgress: (done, total) => setProgress({ done, total }),
      });
      setIndex(built);
    } catch (error) {
      fail(error, getEmbeddingModelId(providerId));
    } finally {
      setProgress(null);
      setBusy(null);
      abortRef.current = null;
    }
  };

  const ask = async () => {
    if (!index) return;
    const controller = new AbortController();
    abortRef.current = controller;
    setBusy('asking');
    setFailure(null);
    resetResults();
    let stage: 'retrieve' | 'answer' = 'retrieve';
    try {
      const retrieved = await retrieve(index, question, k, controller.signal);
      setResults(retrieved);
      stage = 'answer';
      let text = '';
      await runPrompt({
        model: modelFactory({
          providerId,
          modelId: provider.defaultModel,
          apiKey: key,
        }),
        prompt: buildCitationPrompt(question, retrieved),
        abortSignal: controller.signal,
        onText: (delta) => {
          text += delta;
          setAnswerText(text);
        },
      });
      setAnswer(parseAnswer(text, retrieved.length));
    } catch (error) {
      fail(error, stage === 'retrieve' ? getEmbeddingModelId(providerId) : provider.defaultModel);
    } finally {
      setBusy(null);
      abortRef.current = null;
    }
  };

  const sources = index ? [...new Set(index.entries.map((entry) => entry.chunk.lessonTitle))] : [];
  const cited = new Set(answer?.cited ?? []);
  const box = 'rounded-md border border-line bg-canvas p-3';

  return (
    <section
      data-testid="rag-playground"
      aria-labelledby={`${id}-heading`}
      className="mt-10 max-w-2xl rounded-md border border-line bg-surface p-4 sm:p-6"
    >
      <h2 id={`${id}-heading`} className="font-display text-xl font-semibold text-ink">
        {ui.ragHeading}
      </h2>
      <p className="mt-2 text-sm text-muted">{ui.ragCorpusNote}</p>

      <label className="mt-4 grid gap-1 text-sm text-ink">
        {ui.playgroundProviderLabel}
        <select
          value={providerId}
          onChange={(event) => selectProvider(event.target.value as RagProviderId)}
          disabled={busy !== null}
          className="rounded-md border border-line bg-canvas p-2"
        >
          {RAG_PROVIDERS.map((option) => (
            <option key={option.id} value={option.id}>
              {option.label}
            </option>
          ))}
        </select>
      </label>
      <p className="mt-1 text-xs text-muted">{ui.ragProvidersNote}</p>

      {provider.requiresKey && (
        <ApiKeyField
          providerId={providerId}
          providerLabel={provider.label}
          apiKey={apiKey}
          onChange={(value) => {
            setApiKey(value);
            saveApiKey(providerId, value);
          }}
          onClear={() => {
            clearApiKey(providerId);
            setApiKey('');
          }}
          disabled={busy !== null}
          ui={ui}
        />
      )}

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={startIndexing}
          disabled={busy !== null || missingKey}
          className="rounded-md bg-accent px-4 py-2 font-semibold text-canvas disabled:opacity-50"
        >
          {ui.ragBuildIndex}
        </button>
        {busy !== null && (
          <button
            type="button"
            onClick={() => abortRef.current?.abort()}
            className="rounded-md border border-line px-4 py-2 text-ink"
          >
            {ui.playgroundStop}
          </button>
        )}
        <p aria-live="polite" className="text-sm text-ink">
          {progress &&
            ui.ragIndexing
              .replace('{done}', String(progress.done))
              .replace('{total}', String(progress.total))}
          {index &&
            !busy &&
            ui.ragIndexReady
              .replace('{count}', String(index.entries.length))
              .replace('{sources}', String(sources.length))}
          {discarded && ui.ragIndexDiscarded}
        </p>
      </div>

      {index && (
        <details className="mt-2 text-sm text-ink">
          <summary className="cursor-pointer">{ui.ragSourcesLabel}</summary>
          <ul data-testid="rag-sources" className="mt-1 list-disc pl-5 text-muted">
            {sources.map((source) => (
              <li key={source}>{source}</li>
            ))}
          </ul>
        </details>
      )}

      <div className="mt-4 grid gap-4 sm:grid-cols-[1fr_auto]">
        <label className="grid gap-1 text-sm text-ink">
          {ui.ragQuestionLabel}
          <input
            value={question}
            onChange={(event) => setQuestion(event.target.value)}
            className="rounded-md border border-line bg-canvas p-2"
          />
        </label>
        <label className="grid gap-1 text-sm text-ink">
          {ui.ragKLabel}
          <select
            value={k}
            onChange={(event) => setK(Number(event.target.value))}
            className="rounded-md border border-line bg-canvas p-2"
          >
            {K_OPTIONS.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </label>
      </div>

      <button
        type="button"
        onClick={ask}
        disabled={!index || busy !== null || question.trim() === ''}
        className="mt-4 rounded-md bg-accent px-4 py-2 font-semibold text-canvas disabled:opacity-50"
      >
        {busy === 'asking' ? ui.ragAsking : ui.ragAsk}
      </button>

      {failure && (
        <ErrorMessage
          category={failure.category}
          modelId={failure.modelId}
          isOllama={failure.isOllama}
          ui={ui}
          onUseHostedProvider={() => selectProvider('openai')}
        />
      )}

      {results.length > 0 && (
        <>
          <h3 className="mt-6 text-sm font-semibold text-ink">{ui.ragRetrievedLabel}</h3>
          <ol data-testid="rag-retrieved" className="mt-2 grid gap-2">
            {results.map((result) => {
              const isCited = cited.has(result.rank);
              return (
                <li
                  key={result.chunk.id}
                  data-cited={String(isCited)}
                  className={`${box} text-sm ${isCited ? 'border-accent' : ''}`}
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-2 font-mono text-xs text-muted">
                    <span>
                      [{result.rank}] {result.chunk.lessonTitle} · {result.chunk.heading}
                    </span>
                    <span>
                      {isCited && (
                        <span className="mr-2 font-semibold text-accent">{ui.ragCitedLabel}</span>
                      )}
                      {ui.ragScoreLabel}{' '}
                      <span data-testid="rag-score">{result.score.toFixed(3)}</span>
                    </span>
                  </div>
                  <p className="mt-1 text-ink">{result.chunk.text}</p>
                </li>
              );
            })}
          </ol>
        </>
      )}

      {(answerText || answer) && (
        <>
          <h3 className="mt-6 text-sm font-semibold text-ink">{ui.ragAnswerLabel}</h3>
          <output
            data-testid="rag-answer"
            aria-live="polite"
            className="mt-2 block whitespace-pre-wrap rounded-md bg-terminal p-4 font-mono text-sm text-terminal-ink"
          >
            {answer?.refused
              ? ui.ragNotInSources
              : answer
                ? answer.parts.map((part, i) =>
                    part.type === 'text' ? (
                      <span key={i}>{part.text}</span>
                    ) : (
                      <sup
                        key={i}
                        data-testid={`rag-citation-${part.source}`}
                        className="px-0.5 font-semibold text-accent"
                      >
                        {part.source}
                      </sup>
                    ),
                  )
                : answerText}
          </output>
          {answer && !answer.refused && answer.cited.length === 0 && (
            <p className="mt-2 text-sm text-muted">{ui.ragNoCitations}</p>
          )}
        </>
      )}
    </section>
  );
}
