import { describe, expect, it } from 'vitest';
import { getLanguageSwitchHref } from '../../src/lib/i18n';

describe('getLanguageSwitchHref', () => {
  it('returns the counterpart page when it exists in the other language', () => {
    expect(
      getLanguageSwitchHref('en', [
        { hreflang: 'en-US', href: '/lessons/a' },
        { hreflang: 'es', href: '/es/lessons/a' },
      ])
    ).toBe('/es/lessons/a');
  });

  it('falls back to the other language course home when there is no counterpart', () => {
    expect(getLanguageSwitchHref('en', [{ hreflang: 'en-US', href: '/lessons/a' }])).toBe('/es/');
    expect(getLanguageSwitchHref('es', [])).toBe('/');
  });
});
