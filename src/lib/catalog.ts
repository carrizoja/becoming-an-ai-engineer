import { z } from 'astro/zod';

export const localeSchema = z.enum(['en', 'es']);
export type Locale = z.infer<typeof localeSchema>;

export const accessPathsSchema = z.enum(['ollama', 'api-key', 'both']);
export type AccessPaths = z.infer<typeof accessPathsSchema>;

export const exerciseSchema = z.object({
  url: z
    .string()
    .url()
    .refine((value) => value.startsWith('https://') || value.startsWith('http://'), {
      message: 'Exercise URL must start with http:// or https://',
    }),
  accessPaths: accessPathsSchema,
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

export function getCourseHomePath(locale: Locale = 'en'): string {
  return locale === 'en' ? '/' : `/${locale}/`;
}

export function getModulePath(slug: string, locale: Locale = 'en'): string {
  return locale === 'en' ? `/modules/${slug}` : `/${locale}/modules/${slug}`;
}

export function getLessonPath(slug: string, locale: Locale = 'en'): string {
  return locale === 'en' ? `/lessons/${slug}` : `/${locale}/lessons/${slug}`;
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
