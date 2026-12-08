import { z } from 'astro/zod';

export const localeSchema = z.enum(['en', 'es']);
export type Locale = z.infer<typeof localeSchema>;

export const accessPathsSchema = z.enum(['ollama', 'api-key', 'both']);
export type AccessPaths = z.infer<typeof accessPathsSchema>;

export const exerciseLanguageSchema = z.enum(['python', 'typescript']);
export type ExerciseLanguage = z.infer<typeof exerciseLanguageSchema>;

/** Local services an exercise needs besides Ollama. */
export const exerciseServiceSchema = z.enum(['docker']);
export type ExerciseService = z.infer<typeof exerciseServiceSchema>;

export const exerciseSchema = z.object({
  url: z
    .string()
    .url()
    .refine((value) => value.startsWith('https://') || value.startsWith('http://'), {
      message: 'Exercise URL must start with http:// or https://',
    }),
  accessPaths: accessPathsSchema,
  languages: z.array(exerciseLanguageSchema).nonempty().default(['python', 'typescript']),
  services: z.array(exerciseServiceSchema).default([]),
});
export type Exercise = z.infer<typeof exerciseSchema>;

export const moduleFrontmatterSchema = z.object({
  number: z.number().int().min(0),
  title: z.string().min(1),
  summary: z.string().min(1),
  published: z.boolean(),
  sourceHash: z.string().min(1).optional(),
});
export type ModuleFrontmatter = z.infer<typeof moduleFrontmatterSchema>;

export const lessonFrontmatterSchema = z.object({
  module: z.number().int().min(0),
  order: z.number().int().min(1),
  title: z.string().min(1),
  summary: z.string().min(1),
  published: z.boolean(),
  readingTime: z.number().int().positive(),
  exercise: exerciseSchema.optional(),
  sourceHash: z.string().min(1).optional(),
});
export type LessonFrontmatter = z.infer<typeof lessonFrontmatterSchema>;

export interface ParsedEntryId {
  locale: Locale;
  slug: string;
}

export function parseEntryId(id: string): ParsedEntryId {
  const slashIndex = id.indexOf('/');
  if (slashIndex <= 0) {
    throw new Error(
      `Invalid content entry ID "${id}". Expected "<locale>/<slug>" such as "en/foundations".`
    );
  }

  const rawLocale = id.slice(0, slashIndex);
  const slug = id.slice(slashIndex + 1).trim();
  const parsedLocale = localeSchema.safeParse(rawLocale);

  if (!parsedLocale.success || slug.length === 0) {
    throw new Error(
      `Invalid content entry ID "${id}". Expected locale "en" or "es" and a non-empty slug.`
    );
  }

  return {
    locale: parsedLocale.data,
    slug,
  };
}

export interface RawCollectionEntry<TData> {
  id: string;
  data: TData;
}

export interface CatalogModule<TEntry = unknown> {
  locale: Locale;
  slug: string;
  number: number;
  title: string;
  summary: string;
  published: boolean;
  sourceHash?: string;
  entry: TEntry;
}

export interface CatalogLesson<TEntry = unknown> {
  locale: Locale;
  slug: string;
  module: number;
  order: number;
  title: string;
  summary: string;
  published: boolean;
  readingTime: number;
  exercise?: Exercise;
  sourceHash?: string;
  entry: TEntry;
}

export function formatReadingTime(minutes: number, locale: Locale = 'en'): string {
  return locale === 'es' ? `${minutes} min de lectura` : `${minutes} min read`;
}

const ACCESS_PATH_LABELS: Record<Locale, Record<AccessPaths, string>> = {
  en: {
    ollama: 'Local Ollama',
    'api-key': 'Own API key',
    both: 'Local Ollama and own API key',
  },
  es: {
    ollama: 'Ollama local',
    'api-key': 'Clave de API propia',
    both: 'Ollama local y clave de API propia',
  },
};

export function formatAccessPaths(accessPaths: AccessPaths, locale: Locale = 'en'): string {
  return ACCESS_PATH_LABELS[locale][accessPaths];
}

const EXERCISE_LANGUAGE_LABELS: Record<ExerciseLanguage, string> = {
  python: 'Python',
  typescript: 'TypeScript',
};

const EXERCISE_SERVICE_LABELS: Record<ExerciseService, string> = {
  docker: 'Docker',
};

export function formatExerciseLanguages(languages: readonly ExerciseLanguage[]): string {
  return languages.map((language) => EXERCISE_LANGUAGE_LABELS[language]).join(', ');
}

export function formatExerciseServices(services: readonly ExerciseService[]): string {
  return services.map((service) => EXERCISE_SERVICE_LABELS[service]).join(', ');
}

/** The site's base path: "/" locally, "/<repo>/" on a GitHub Pages project site. */
const SITE_BASE: string = import.meta.env.BASE_URL ?? '/';

/** Prefixes a root-relative path with the site's base path. */
export function withBase(pathname: string, base: string = SITE_BASE): string {
  const prefix = base.replace(/\/+$/, '');
  return `${prefix}${pathname}`;
}

export function getCourseHomePath(locale: Locale = 'en'): string {
  return withBase(locale === 'en' ? '/' : `/${locale}/`);
}

export function getModulePath(slug: string, locale: Locale = 'en'): string {
  return withBase(locale === 'en' ? `/modules/${slug}` : `/${locale}/modules/${slug}`);
}

export function getLessonPath(slug: string, locale: Locale = 'en'): string {
  return withBase(locale === 'en' ? `/lessons/${slug}` : `/${locale}/lessons/${slug}`);
}

export function getProgressPath(locale: Locale = 'en'): string {
  return withBase(locale === 'en' ? '/progress' : `/${locale}/progress`);
}

export function getPublishedModules<TEntry extends RawCollectionEntry<ModuleFrontmatter>>(
  entries: readonly TEntry[],
  locale: Locale = 'en'
): CatalogModule<TEntry>[] {
  const seenNumbers = new Map<number, string>();
  const modules: CatalogModule<TEntry>[] = [];

  for (const entry of entries) {
    const parsed = parseEntryId(entry.id);
    if (parsed.locale !== locale || !entry.data.published) {
      continue;
    }

    const existingSlug = seenNumbers.get(entry.data.number);
    if (existingSlug !== undefined) {
      throw new Error(
        `Duplicate module number ${entry.data.number} in locale "${locale}" between "${existingSlug}" and "${parsed.slug}".`
      );
    }

    seenNumbers.set(entry.data.number, parsed.slug);
    modules.push({
      locale: parsed.locale,
      slug: parsed.slug,
      number: entry.data.number,
      title: entry.data.title,
      summary: entry.data.summary,
      published: entry.data.published,
      sourceHash: entry.data.sourceHash,
      entry,
    });
  }

  return modules.sort((a, b) => a.number - b.number);
}

export function getPublishedLessonsForModule<
  TEntry extends RawCollectionEntry<LessonFrontmatter>,
>(
  entries: readonly TEntry[],
  moduleNumber: number,
  locale: Locale = 'en'
): CatalogLesson<TEntry>[] {
  const seenOrders = new Map<number, string>();
  const lessons: CatalogLesson<TEntry>[] = [];

  for (const entry of entries) {
    const parsed = parseEntryId(entry.id);
    if (parsed.locale !== locale || !entry.data.published || entry.data.module !== moduleNumber) {
      continue;
    }

    const existingSlug = seenOrders.get(entry.data.order);
    if (existingSlug !== undefined) {
      throw new Error(
        `Duplicate lesson order ${entry.data.order} in module ${moduleNumber} for locale "${locale}" between "${existingSlug}" and "${parsed.slug}".`
      );
    }

    seenOrders.set(entry.data.order, parsed.slug);
    lessons.push({
      locale: parsed.locale,
      slug: parsed.slug,
      module: entry.data.module,
      order: entry.data.order,
      title: entry.data.title,
      summary: entry.data.summary,
      published: entry.data.published,
      readingTime: entry.data.readingTime,
      exercise: entry.data.exercise,
      sourceHash: entry.data.sourceHash,
      entry,
    });
  }

  return lessons.sort((a, b) => a.order - b.order);
}

export interface LessonNavigationItem<TModuleEntry = unknown, TLessonEntry = unknown> {
  lesson: CatalogLesson<TLessonEntry>;
  module: CatalogModule<TModuleEntry>;
  previous: CatalogLesson<TLessonEntry> | null;
  next: CatalogLesson<TLessonEntry> | null;
}

export function getCurriculumLessonSequence<
  TModuleEntry extends RawCollectionEntry<ModuleFrontmatter>,
  TLessonEntry extends RawCollectionEntry<LessonFrontmatter>,
>(
  moduleEntries: readonly TModuleEntry[],
  lessonEntries: readonly TLessonEntry[],
  locale: Locale = 'en'
): LessonNavigationItem<TModuleEntry, TLessonEntry>[] {
  const knownModuleNumbers = new Set<number>();
  for (const modEntry of moduleEntries) {
    const parsed = parseEntryId(modEntry.id);
    if (parsed.locale === locale) {
      knownModuleNumbers.add(modEntry.data.number);
    }
  }

  for (const lessonEntry of lessonEntries) {
    const parsed = parseEntryId(lessonEntry.id);
    if (parsed.locale === locale && lessonEntry.data.published) {
      if (!knownModuleNumbers.has(lessonEntry.data.module)) {
        throw new Error(
          `Lesson "${parsed.slug}" in locale "${locale}" references unknown module ${lessonEntry.data.module}.`
        );
      }
    }
  }

  const publishedModules = getPublishedModules(moduleEntries, locale);
  const orderedPairs: Array<{
    lesson: CatalogLesson<TLessonEntry>;
    module: CatalogModule<TModuleEntry>;
  }> = [];

  for (const mod of publishedModules) {
    const moduleLessons = getPublishedLessonsForModule(lessonEntries, mod.number, locale);
    for (const lesson of moduleLessons) {
      orderedPairs.push({ lesson, module: mod });
    }
  }

  return orderedPairs.map((pair, index) => ({
    lesson: pair.lesson,
    module: pair.module,
    previous: orderedPairs[index - 1]?.lesson ?? null,
    next: orderedPairs[index + 1]?.lesson ?? null,
  }));
}

export type WithFallback<T> = T & {
  /** True when the item is the English original shown in place of a missing translation. */
  isFallback: boolean;
};

function overlayTranslations<T extends { slug: string }>(
  base: readonly T[],
  translated: readonly T[]
): WithFallback<T>[] {
  const bySlug = new Map(translated.map((item) => [item.slug, item]));
  return base.map((item) => {
    const translation = bySlug.get(item.slug);
    return translation ? { ...translation, isFallback: false } : { ...item, isFallback: true };
  });
}

/**
 * Published modules for a locale, in English curriculum order. English is the
 * source of truth: a module missing in the locale is the English original.
 */
export function getLocalizedModules<TEntry extends RawCollectionEntry<ModuleFrontmatter>>(
  entries: readonly TEntry[],
  locale: Locale
): WithFallback<CatalogModule<TEntry>>[] {
  const base = getPublishedModules(entries, 'en');
  if (locale === 'en') {
    return base.map((mod) => ({ ...mod, isFallback: false }));
  }
  return overlayTranslations(base, getPublishedModules(entries, locale));
}

/** Published lessons of one module for a locale, in English order, with fallbacks. */
export function getLocalizedLessonsForModule<TEntry extends RawCollectionEntry<LessonFrontmatter>>(
  entries: readonly TEntry[],
  moduleNumber: number,
  locale: Locale
): WithFallback<CatalogLesson<TEntry>>[] {
  const base = getPublishedLessonsForModule(entries, moduleNumber, 'en');
  if (locale === 'en') {
    return base.map((lesson) => ({ ...lesson, isFallback: false }));
  }
  return overlayTranslations(base, getPublishedLessonsForModule(entries, moduleNumber, locale));
}

export interface LocalizedNavigationItem<TModuleEntry = unknown, TLessonEntry = unknown> {
  lesson: WithFallback<CatalogLesson<TLessonEntry>>;
  module: WithFallback<CatalogModule<TModuleEntry>>;
  previous: WithFallback<CatalogLesson<TLessonEntry>> | null;
  next: WithFallback<CatalogLesson<TLessonEntry>> | null;
}

/** The full lesson sequence for a locale, following the English curriculum. */
export function getLocalizedLessonSequence<
  TModuleEntry extends RawCollectionEntry<ModuleFrontmatter>,
  TLessonEntry extends RawCollectionEntry<LessonFrontmatter>,
>(
  moduleEntries: readonly TModuleEntry[],
  lessonEntries: readonly TLessonEntry[],
  locale: Locale
): LocalizedNavigationItem<TModuleEntry, TLessonEntry>[] {
  // Validates the English curriculum (unknown modules, duplicate orders).
  getCurriculumLessonSequence(moduleEntries, lessonEntries, 'en');

  const pairs = getLocalizedModules(moduleEntries, locale).flatMap((mod) =>
    getLocalizedLessonsForModule(lessonEntries, mod.number, locale).map((lesson) => ({
      lesson,
      module: mod,
    }))
  );

  return pairs.map((pair, index) => ({
    ...pair,
    previous: pairs[index - 1]?.lesson ?? null,
    next: pairs[index + 1]?.lesson ?? null,
  }));
}
