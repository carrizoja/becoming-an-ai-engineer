import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { withIsolatedAstroBuild } from '../helpers/astro-build';

describe('CONTRIBUTING.md authoring guide and fixture verification', () => {
  it('documents module and lesson paths, frontmatter tables, templates, and verification steps', async () => {
    const contributing = await readFile(path.resolve('CONTRIBUTING.md'), 'utf-8');

    expect(contributing).toContain('src/content/modules/en/');
    expect(contributing).toContain('src/content/lessons/en/');

    for (const field of [
      'number',
      'module',
      'order',
      'title',
      'summary',
      'published',
      'readingTime',
      'exercise',
      'accessPaths',
      'ollama',
      'api-key',
      'both',
    ]) {
      expect(contributing).toContain(field);
    }

    expect(contributing).toContain('npm run build');
  });

  it(
    'builds a fixture module and fixture lesson authored strictly from CONTRIBUTING.md instructions',
    async () => {
      await readFile(path.resolve('CONTRIBUTING.md'), 'utf-8');

      await withIsolatedAstroBuild('tests/fixtures/contributing-guide', async ({ outDir }) => {
        const homeHtml = await readFile(path.join(outDir, 'index.html'), 'utf-8');
        expect(homeHtml).toContain('Module 0: Evaluation Basics');
        expect(homeHtml).toContain('/modules/evaluation-basics');

        const moduleHtml = await readFile(
          path.join(outDir, 'modules', 'evaluation-basics', 'index.html'),
          'utf-8'
        );
        expect(moduleHtml).toContain('Measuring Faithfulness');
        expect(moduleHtml).toContain('10 min read');
        expect(moduleHtml).toContain('/lessons/measuring-faithfulness');
        expect(moduleHtml).toContain('Choosing Evaluation Datasets');
        expect(moduleHtml).toContain('6 min read');

        const lessonHtml = await readFile(
          path.join(outDir, 'lessons', 'measuring-faithfulness', 'index.html'),
          'utf-8'
        );
        expect(lessonHtml).toContain('Measuring Faithfulness');
        expect(lessonHtml).toContain('/modules/evaluation-basics');
        expect(lessonHtml).toContain(
          'https://github.com/carrizoja/becoming-an-ai-engineer-labs/tree/main/module-00-evals/01-measuring-faithfulness'
        );
        expect(lessonHtml).toContain('Local Ollama and own API key');
        expect(lessonHtml).toContain('/lessons/choosing-evaluation-datasets');

        const secondLessonHtml = await readFile(
          path.join(outDir, 'lessons', 'choosing-evaluation-datasets', 'index.html'),
          'utf-8'
        );
        expect(secondLessonHtml).toContain('Choosing Evaluation Datasets');
        expect(secondLessonHtml).toContain('/lessons/measuring-faithfulness');
        expect(secondLessonHtml).not.toContain('Hands-On Exercise');
      });
    },
    30_000
  );
});
