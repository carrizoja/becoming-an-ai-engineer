// @vitest-environment node
import { readFile } from "node:fs/promises";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { exerciseSchema } from "../../src/lib/catalog";
import { withIsolatedAstroBuild } from "../helpers/astro-build";

const URL = "https://github.com/carrizoja/becoming-an-ai-engineer-labs";

describe("exercise schema", () => {
  it("defaults to both languages and no services", () => {
    expect(
      exerciseSchema.parse({ url: URL, accessPaths: "ollama" }),
    ).toMatchObject({
      languages: ["python", "typescript"],
      services: [],
    });
  });

  it("rejects an unknown language or service", () => {
    expect(() =>
      exerciseSchema.parse({
        url: URL,
        accessPaths: "ollama",
        languages: ["rust"],
      }),
    ).toThrow();
    expect(() =>
      exerciseSchema.parse({
        url: URL,
        accessPaths: "ollama",
        services: ["redis"],
      }),
    ).toThrow();
  });
});

describe("exercise section rendering", () => {
  it("shows languages for every exercise and Docker only when required", async () => {
    await withIsolatedAstroBuild(
      "tests/fixtures/exercise-metadata",
      async ({ outDir }) => {
        const page = (slug: string) =>
          readFile(path.join(outDir, "lessons", slug, "index.html"), "utf-8");
        const text = (html: string, testId: string) =>
          new RegExp(`data-testid="${testId}"[^>]*>([^<]*)<`)
            .exec(html)?.[1]
            .trim();

        const defaults = await page("default-exercise");
        expect(text(defaults, "exercise-languages")).toBe("Python, TypeScript");
        expect(defaults).not.toContain('data-testid="exercise-services"');

        const docker = await page("docker-exercise");
        expect(text(docker, "exercise-languages")).toBe("Python");
        expect(text(docker, "exercise-services")).toBe("Docker");
        expect(docker).toContain("Requires:");
      },
    );
  }, 120_000);
});
