// @vitest-environment node
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { withIsolatedAstroBuild } from '../helpers/astro-build';

describe('learning in public introduction', () => {
  it(
    'renders on the English and Spanish course homes',
    async () => {
      await withIsolatedAstroBuild('tests/fixtures/translation-fallback', async ({ outDir }) => {
        const en = await readFile(path.join(outDir, 'index.html'), 'utf-8');
        const es = await readFile(path.join(outDir, 'es', 'index.html'), 'utf-8');

        expect(en).toContain('data-testid="learning-in-public"');
        expect(en).toContain('Learning in public');
        expect(en).toContain('I am not an AI expert teaching from the summit.');
        expect(es).toContain('data-testid="learning-in-public"');
        expect(es).toContain('Aprendiendo en público');
        expect(es).toContain('No soy un experto en IA enseñando desde la cima.');
      });
    },
    60_000
  );
});
