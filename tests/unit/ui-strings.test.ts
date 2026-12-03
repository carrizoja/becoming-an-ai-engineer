import { describe, expect, it } from 'vitest';
import { findMissingKeys, getUiStrings, uiStrings } from '../../src/lib/ui-strings';

describe('UI string dictionaries', () => {
  it('reports a key that exists in one language but not the other', () => {
    const missing = findMissingKeys({
      en: { siteTitle: 'AI Engineer Course', onlyInEnglish: 'Hello' },
      es: { siteTitle: 'Curso de Ingeniería de IA', onlyInSpanish: 'Hola' },
    });

    expect(missing).toEqual([
      { key: 'onlyInEnglish', missingIn: 'es' },
      { key: 'onlyInSpanish', missingIn: 'en' },
    ]);
  });

  it('reports a key whose translation is empty', () => {
    expect(findMissingKeys({ en: { a: 'A' }, es: { a: '' } })).toEqual([
      { key: 'a', missingIn: 'es' },
    ]);
  });

  it('has every site chrome key in both English and Spanish', () => {
    expect(findMissingKeys(uiStrings)).toEqual([]);
  });

  it('returns the dictionary for the requested locale', () => {
    expect(getUiStrings('en').siteTitle).toBe('Becoming an AI Engineer');
    expect(getUiStrings('es').siteTitle).toBe('Convirtiéndome en ingeniero de IA');
  });
});
