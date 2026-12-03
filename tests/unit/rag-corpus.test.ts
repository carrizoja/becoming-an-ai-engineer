// @vitest-environment node
import { readFile } from "node:fs/promises";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  CHUNK_MAX_CHARS,
  buildLessonChunks,
  chunkText,
  extractProse,
} from "../../src/lib/rag/corpus";
import { withIsolatedAstroBuild } from "../helpers/astro-build";

const LESSON_BODY = `
import Playground from '@components/Playground';

Intro paragraph about the lesson.

## First topic

Prose before code.

\`\`\`python
print("code is not part of the corpus")
\`\`\`

<Playground
  client:visible
  initialPrompt={\`Summarize the review between <review> tags.\`}
/>

Prose after the playground.

1. Install the tool:
   \`\`\`bash
   indented-command --should-vanish
   \`\`\`

## Second topic

Second section text.
`;

describe("extractProse", () => {
  it("drops imports, code blocks, and component blocks but keeps prose", () => {
    const prose = extractProse(LESSON_BODY);

    expect(prose).toContain("Intro paragraph about the lesson.");
    expect(prose).toContain("Prose before code.");
    expect(prose).toContain("Prose after the playground.");
    expect(prose).not.toContain("import Playground");
    expect(prose).not.toContain("print(");
    expect(prose).not.toContain("indented-command");
    expect(prose).toContain("1. Install the tool:");
    expect(prose).not.toContain("Summarize the review");
  });
});

describe("chunkText", () => {
  const sentence = (n: number) =>
    `Sentence number ${n} says something useful about retrieval.`;
  const longText = Array.from({ length: 120 }, (_, i) => sentence(i)).join(" ");

  it("keeps every chunk within the size limit and covers the whole text", () => {
    const chunks = chunkText(longText, { maxChars: 400, overlapChars: 80 });

    expect(chunks.length).toBeGreaterThan(1);
    for (const chunk of chunks) {
      expect(chunk.length).toBeLessThanOrEqual(400);
    }
    for (let i = 0; i < 120; i += 1) {
      expect(chunks.some((chunk) => chunk.includes(sentence(i)))).toBe(true);
    }
  });

  it("repeats the end of one chunk at the start of the next", () => {
    const chunks = chunkText(longText, { maxChars: 400, overlapChars: 80 });
    const lastSentenceOfFirst = chunks[0].split(/(?<=\.)\s+/).at(-1)!;

    expect(chunks[1].startsWith(lastSentenceOfFirst)).toBe(true);
  });

  it("hard-splits a single sentence longer than the limit", () => {
    const chunks = chunkText("x".repeat(1000), {
      maxChars: 300,
      overlapChars: 50,
    });

    expect(chunks.length).toBeGreaterThanOrEqual(4);
    for (const chunk of chunks) {
      expect(chunk.length).toBeLessThanOrEqual(300);
    }
  });

  it("rejects an overlap that is not smaller than the size limit", () => {
    expect(() =>
      chunkText("text", { maxChars: 100, overlapChars: 100 }),
    ).toThrow();
  });
});

describe("buildLessonChunks", () => {
  it("splits by heading and gives stable ids from slug, heading, and position", () => {
    const lesson = {
      slug: "demo-lesson",
      title: "Demo Lesson",
      body: LESSON_BODY,
    };
    const chunks = buildLessonChunks(lesson);

    expect(chunks.map((chunk) => chunk.id)).toEqual([
      "demo-lesson--introduction--0",
      "demo-lesson--first-topic--0",
      "demo-lesson--second-topic--0",
    ]);
    expect(chunks[1]).toMatchObject({
      lesson: "demo-lesson",
      lessonTitle: "Demo Lesson",
      heading: "First topic",
    });
    expect(buildLessonChunks(lesson)).toEqual(chunks);
    for (const chunk of chunks) {
      expect(chunk.text.length).toBeLessThanOrEqual(CHUNK_MAX_CHARS);
    }
  });
});

describe("corpus endpoint", () => {
  it("exports published lessons only, identically across two builds", async () => {
    const read = () =>
      withIsolatedAstroBuild(
        "tests/fixtures/translation-fallback",
        async ({ outDir }) =>
          readFile(path.join(outDir, "rag", "corpus.json"), "utf-8"),
      );
    const first = await read();
    const second = await read();
    const corpus = JSON.parse(first) as { lesson: string }[];

    expect(second).toBe(first);
    expect(new Set(corpus.map((chunk) => chunk.lesson))).toEqual(
      new Set(["translated-lesson", "untranslated-lesson"]),
    );
  }, 120_000);
});
