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
