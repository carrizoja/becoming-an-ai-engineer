import type { Locale } from './catalog';

export type HtmlLang = 'en-US' | 'es';

export function getHtmlLang(locale: Locale): HtmlLang {
  return locale === 'es' ? 'es' : 'en-US';
}

export function getTargetLocale(locale: Locale): Locale {
  return locale === 'en' ? 'es' : 'en';
}
