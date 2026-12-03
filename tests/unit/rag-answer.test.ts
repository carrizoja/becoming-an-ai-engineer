import { describe, expect, it } from 'vitest';
import { NOT_IN_SOURCES, buildCitationPrompt, parseAnswer } from '../../src/lib/rag/answer';
import type { SearchResult } from '../../src/lib/rag/vector-index';

const result = (rank: number, text: string): SearchResult => ({
  rank,
  score: 1 - rank / 10,
  chunk: { id: `c${rank}`, lesson: 'l', lessonTitle: 'L', heading: 'H', text },
});

describe('buildCitationPrompt', () => {
  it('numbers the sources in rank order and puts the instructions after them', () => {
    const prompt = buildCitationPrompt('What is a token?', [
      result(1, 'First.'),
      result(2, 'Second.'),
    ]);

    expect(prompt.indexOf('[1] First.')).toBeGreaterThanOrEqual(0);
    expect(prompt.indexOf('[2] Second.')).toBeGreaterThan(prompt.indexOf('[1] First.'));
    expect(prompt.indexOf('Question: What is a token?')).toBeGreaterThan(prompt.indexOf('[2]'));
    expect(prompt.trimEnd().endsWith(NOT_IN_SOURCES)).toBe(true);
  });
});

describe('parseAnswer', () => {
  it('collects the cited source numbers that exist, in order of first use', () => {
    const answer = parseAnswer('Tokens are units [3]. They cost money [1][3].', 3);

    expect(answer.refused).toBe(false);
    expect(answer.cited).toEqual([3, 1]);
  });

  it('ignores markers that point outside the retrieved sources', () => {
    expect(parseAnswer('Claim [7]. Other [2].', 3).cited).toEqual([2]);
  });

  it('splits the text into plain parts and citation parts for rendering', () => {
    expect(parseAnswer('A [1]. B [2].', 2).parts).toEqual([
      { type: 'text', text: 'A ' },
      { type: 'citation', source: 1 },
      { type: 'text', text: '. B ' },
      { type: 'citation', source: 2 },
      { type: 'text', text: '.' },
    ]);
  });

  it('treats the refusal token as a refusal, even with surrounding whitespace', () => {
    expect(parseAnswer(`  ${NOT_IN_SOURCES}\n`, 3)).toMatchObject({
      refused: true,
      cited: [],
    });
  });

  it('does not treat an answer that merely mentions the token as a refusal', () => {
    expect(parseAnswer(`Tokens are units [1]. ${NOT_IN_SOURCES}`, 3).refused).toBe(false);
  });
});
