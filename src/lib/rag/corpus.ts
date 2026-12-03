/**
 * Turns lesson MDX into retrieval chunks. The result is deterministic, so the
 * same content always produces the same chunk ids and text: the playground and
 * the labs search the same corpus, and the labelled questions can point at ids.
 */

export const CHUNK_MAX_CHARS = 800;
export const CHUNK_OVERLAP_CHARS = 150;

/** Modules whose published lessons form the corpus. */
export const CORPUS_MODULES: readonly number[] = [0, 1];

export interface CorpusChunk {
  /** `<lesson slug>--<heading slug>--<position>` */
  id: string;
  lesson: string;
  lessonTitle: string;
  heading: string;
  text: string;
}

export interface CorpusLesson {
  slug: string;
  title: string;
  body: string;
}

export interface ChunkOptions {
  maxChars: number;
  overlapChars: number;
}

/** Keeps the lesson's prose: drops imports, code blocks, components, and comments. */
export function extractProse(body: string): string {
  return body
    .replace(/^[ \t]*```[\s\S]*?^[ \t]*```[ \t]*$/gm, "")
    .replace(/^<[A-Z][\s\S]*?^\/>\s*$/gm, "")
    .replace(/^<[A-Z][^\n]*\/>\s*$/gm, "")
    .replace(/\{\/\*[\s\S]*?\*\/\}/g, "")
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/^(import|export) .*$/gm, "")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/** Splits text into sentence-sized pieces, none longer than maxChars. */
function toPieces(text: string, maxChars: number): string[] {
  const pieces: string[] = [];
  for (const paragraph of text.split(/\n\s*\n/)) {
    const flat = paragraph.replace(/\s+/g, " ").trim();
    if (!flat) continue;
    for (const sentence of flat.split(/(?<=[.!?:])\s+/)) {
      for (let start = 0; start < sentence.length; start += maxChars) {
        pieces.push(sentence.slice(start, start + maxChars));
      }
    }
  }
  return pieces;
}

/**
 * Greedy packing of sentences into chunks of at most maxChars. The next chunk
 * starts with the last sentences of the previous one, up to overlapChars.
 */
export function chunkText(
  text: string,
  { maxChars, overlapChars }: ChunkOptions,
): string[] {
  if (overlapChars >= maxChars) {
    throw new Error("overlapChars must be smaller than maxChars");
  }
  const pieces = toPieces(text, maxChars);
  const chunks: string[] = [];
  let current: string[] = [];
  const length = (parts: string[]) => parts.join(" ").length;

  for (const piece of pieces) {
    if (current.length > 0 && length([...current, piece]) > maxChars) {
      chunks.push(current.join(" "));
      const overlap: string[] = [];
      for (let i = current.length - 1; i >= 0; i -= 1) {
        const candidate = [current[i], ...overlap];
        if (
          length(candidate) > overlapChars ||
          length([...candidate, piece]) > maxChars
        )
          break;
        overlap.unshift(current[i]);
      }
      current = overlap;
    }
    current.push(piece);
  }
  if (current.length > 0) {
    chunks.push(current.join(" "));
  }
  return chunks;
}

/** Splits one lesson by its `##` headings, then each section by size. */
export function buildLessonChunks(
  lesson: CorpusLesson,
  options: ChunkOptions = {
    maxChars: CHUNK_MAX_CHARS,
    overlapChars: CHUNK_OVERLAP_CHARS,
  },
): CorpusChunk[] {
  const sections: { heading: string; headingSlug: string; text: string }[] = [];
  let heading = lesson.title;
  let headingSlug = "introduction";
  let lines: string[] = [];
  const flush = () => {
    const text = lines.join("\n").trim();
    if (text) sections.push({ heading, headingSlug, text });
  };

  for (const line of extractProse(lesson.body).split("\n")) {
    const match = /^##\s+(.+)$/.exec(line);
    if (match) {
      flush();
      heading = match[1].trim();
      headingSlug = slugify(heading);
      lines = [];
    } else {
      lines.push(line);
    }
  }
  flush();

  return sections.flatMap((section) =>
    chunkText(section.text, options).map((text, position) => ({
      id: `${lesson.slug}--${section.headingSlug}--${position}`,
      lesson: lesson.slug,
      lessonTitle: lesson.title,
      heading: section.heading,
      text,
    })),
  );
}
