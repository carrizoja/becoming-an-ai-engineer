import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { getCurriculumLessonSequence } from '../../lib/catalog';
import { CORPUS_MODULES, buildLessonChunks } from '../../lib/rag/corpus';

/** Build-time export of the RAG corpus: published English lessons of the corpus modules. */
export const GET: APIRoute = async () => {
  const [modules, lessons] = await Promise.all([
    getCollection('modules'),
    getCollection('lessons'),
  ]);
  const chunks = getCurriculumLessonSequence(modules, lessons, 'en')
    .filter((item) => CORPUS_MODULES.includes(item.lesson.module))
    .flatMap((item) =>
      buildLessonChunks({
        slug: item.lesson.slug,
        title: item.lesson.title,
        body: item.lesson.entry.body ?? '',
      }),
    );

  return new Response(JSON.stringify(chunks, null, 2), {
    headers: { 'Content-Type': 'application/json' },
  });
};
