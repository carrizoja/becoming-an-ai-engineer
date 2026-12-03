// @vitest-environment node
import { readFile } from "node:fs/promises";
import path from "node:path";
import { describe, expect, it } from "vitest";
import questions from "../../src/data/rag-questions.json";
import { withIsolatedAstroBuild } from "../helpers/astro-build";

describe("labelled RAG questions", () => {
  it("has at least 15 answerable questions and one the corpus cannot answer", () => {
    expect(
      questions.filter((q) => q.expectedChunkIds.length > 0).length,
    ).toBeGreaterThanOrEqual(15);
    expect(questions.some((q) => q.expectedChunkIds.length === 0)).toBe(true);
  });

  it("points every expected chunk id at a chunk in the real corpus", async () => {
    const ids = await withIsolatedAstroBuild(
      "src/content",
      async ({ outDir }) => {
        const corpus = JSON.parse(
          await readFile(path.join(outDir, "rag", "corpus.json"), "utf-8"),
        );
        return new Set((corpus as { id: string }[]).map((chunk) => chunk.id));
      },
    );
    const missing = questions
      .flatMap((q) => q.expectedChunkIds)
      .filter((id) => !ids.has(id));

    expect(missing).toEqual([]);
  }, 120_000);
});
