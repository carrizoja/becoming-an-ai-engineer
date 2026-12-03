// @vitest-environment node
import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { withIsolatedAstroBuild } from "../helpers/astro-build";

describe("unpublished content", () => {
  it("keeps an unpublished module and a draft lesson out of the home page and the build", async () => {
    await withIsolatedAstroBuild(
      "tests/fixtures/translation-fallback",
      async ({ outDir }) => {
        const home = await readFile(path.join(outDir, "index.html"), "utf-8");

        expect(home).toContain("Basics");
        expect(home).not.toContain("Hidden Module");
        expect(
          existsSync(path.join(outDir, "modules", "basics", "index.html")),
        ).toBe(true);
        expect(existsSync(path.join(outDir, "modules", "hidden-module"))).toBe(
          false,
        );
        expect(
          existsSync(
            path.join(outDir, "lessons", "translated-lesson", "index.html"),
          ),
        ).toBe(true);
        expect(existsSync(path.join(outDir, "lessons", "hidden-draft"))).toBe(
          false,
        );
        expect(
          existsSync(path.join(outDir, "es", "lessons", "hidden-draft")),
        ).toBe(false);
      },
    );
  }, 120_000);
});
