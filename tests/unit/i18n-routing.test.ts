// @vitest-environment node
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import astroConfig from '../../astro.config.mjs';
import { getHtmlLang } from '../../src/lib/i18n';
import { withIsolatedAstroBuild } from '../helpers/astro-build';

describe('Astro i18n configuration and per-page html lang attributes', () => {
  it('maps en to en-US and es to es', () => {
    expect(getHtmlLang('en')).toBe('en-US');
    expect(getHtmlLang('es')).toBe('es');
  });

  it('configures Astro i18n with defaultLocale en without prefix and es under /es/', () => {
    expect(astroConfig.i18n).toEqual({
      defaultLocale: 'en',
      locales: ['en', 'es'],
      routing: {
        prefixDefaultLocale: false,
      },
    });
  });

  it(
    'builds English routes with lang="en-US" and Spanish /es/ routes with lang="es"',
    async () => {
      await withIsolatedAstroBuild('src/content', async ({ outDir }) => {
        const enHome = await readFile(path.join(outDir, 'index.html'), 'utf-8');
        const esHome = await readFile(path.join(outDir, 'es', 'index.html'), 'utf-8');
        expect(enHome).toMatch(/<html[^>]*\blang="en-US"/);
        expect(esHome).toMatch(/<html[^>]*\blang="es"/);

        const enModule = await readFile(
          path.join(outDir, 'modules', 'foundations', 'index.html'),
          'utf-8'
        );
        const esModule = await readFile(
          path.join(outDir, 'es', 'modules', 'foundations', 'index.html'),
          'utf-8'
        );
        expect(enModule).toMatch(/<html[^>]*\blang="en-US"/);
        expect(esModule).toMatch(/<html[^>]*\blang="es"/);

        const enLesson = await readFile(
          path.join(outDir, 'lessons', 'what-is-an-llm', 'index.html'),
          'utf-8'
        );
        const esLesson = await readFile(
          path.join(outDir, 'es', 'lessons', 'what-is-an-llm', 'index.html'),
          'utf-8'
        );
        expect(enLesson).toMatch(/<html[^>]*\blang="en-US"/);
        expect(esLesson).toMatch(/<html[^>]*\blang="es"/);
      });
    },
    30_000
  );
});
