import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { lessonFrontmatterSchema, moduleFrontmatterSchema } from './lib/catalog';

const contentRoot = process.env.COURSE_CONTENT_DIR ?? './src/content';

function normalizeMdxEntryId({ entry }: { entry: string }): string {
  return entry.replace(/\\/g, '/').replace(/\.mdx$/i, '');
}

const modules = defineCollection({
  loader: glob({
    pattern: '**/*.mdx',
    base: pathToFileURL(path.resolve(contentRoot, 'modules')),
    generateId: normalizeMdxEntryId,
  }),
  schema: moduleFrontmatterSchema,
});

const lessons = defineCollection({
  loader: glob({
    pattern: '**/*.mdx',
    base: pathToFileURL(path.resolve(contentRoot, 'lessons')),
    generateId: normalizeMdxEntryId,
  }),
  schema: lessonFrontmatterSchema,
});

export const collections = {
  modules,
  lessons,
};
