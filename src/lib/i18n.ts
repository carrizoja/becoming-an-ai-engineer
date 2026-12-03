import { getCourseHomePath, type Locale } from './catalog';

export type HtmlLang = 'en-US' | 'es';

export interface AlternateLink {
  hreflang: string;
  href: string;
}

export function getHtmlLang(locale: Locale): HtmlLang {
  return locale === 'es' ? 'es' : 'en-US';
}

export function getTargetLocale(locale: Locale): Locale {
  return locale === 'en' ? 'es' : 'en';
}

/**
 * Where the language switcher leads: the same page in the other language when
 * the page declares that counterpart, otherwise that language's course home.
 */
export function getLanguageSwitchHref(
  locale: Locale,
  alternateLinks: readonly AlternateLink[]
): string {
  const target = getTargetLocale(locale);
  const counterpart = alternateLinks.find((link) => link.hreflang === getHtmlLang(target));
  return counterpart?.href ?? getCourseHomePath(target);
}
