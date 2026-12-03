import type { SearchResult } from './vector-index';

/** What the model replies when no source answers; the UI shows a localized message. */
export const NOT_IN_SOURCES = 'NOT_IN_SOURCES';

/**
 * Sources first, numbered by rank, then the question and the instructions. This
 * layout and the short refusal token were the most reliable with llama3.2 in the
 * spike (design.md, task 1.1).
 */
export function buildCitationPrompt(question: string, results: readonly SearchResult[]): string {
  const sources = results.map((result) => `[${result.rank}] ${result.chunk.text}`).join('\n\n');
  return [
    `Sources:\n${sources}`,
    `Question: ${question}`,
    'Answer in 1-3 sentences using only the sources above. End each sentence with the number of ' +
      `the source it comes from, like [2]. If no source answers the question, reply with only: ${NOT_IN_SOURCES}`,
  ].join('\n\n');
}

export type AnswerPart = { type: 'text'; text: string } | { type: 'citation'; source: number };

export interface ParsedAnswer {
  refused: boolean;
  /** Source numbers cited, in order of first use; out-of-range markers are dropped. */
  cited: number[];
  parts: AnswerPart[];
}

export function parseAnswer(text: string, sourceCount: number): ParsedAnswer {
  if (text.trim() === NOT_IN_SOURCES) {
    return { refused: true, cited: [], parts: [] };
  }
  const parts: AnswerPart[] = [];
  const cited: number[] = [];
  let last = 0;
  for (const match of text.matchAll(/\[(\d+)\]/g)) {
    const source = Number(match[1]);
    if (source < 1 || source > sourceCount) continue;
    if (match.index > last) parts.push({ type: 'text', text: text.slice(last, match.index) });
    parts.push({ type: 'citation', source });
    if (!cited.includes(source)) cited.push(source);
    last = match.index + match[0].length;
  }
  if (last < text.length) parts.push({ type: 'text', text: text.slice(last) });
  return { refused: false, cited, parts };
}
