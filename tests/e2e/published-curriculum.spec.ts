import { readdirSync } from 'node:fs';
import { expect, test } from '@playwright/test';

const englishLessons = readdirSync('src/content/lessons/en')
  .filter((file) => file.endsWith('.mdx'))
  .map((file) => file.replace(/\.mdx$/, ''));

const CURRICULUM = {
  '/': [
    'Module 0: Foundations',
    'Module 1: Prompt Engineering',
    'Module 2: RAG & Vector Databases',
    'Module 3: RAG Frameworks',
    'Module 4: AI Agents',
    'Module 5: Model Context Protocol (MCP)',
  ],
  '/es/': [
    'Módulo 0: Fundamentos',
    'Módulo 1: Ingeniería de prompts',
    'Módulo 2: RAG y bases de datos vectoriales',
    'Módulo 3: Frameworks de RAG',
    'Módulo 4: Agentes de IA',
    'Módulo 5: Protocolo de Contexto de Modelo (MCP)',
  ],
} as const;

test.describe('Published curriculum', () => {
  for (const [home, modules] of Object.entries(CURRICULUM)) {
    test(`${home} lists exactly Module 0 through Module 5 in order`, async ({ page }) => {
      test.fail(home === '/es/'); // Spanish Module 5 is published in OpenSpec tasks 5.1 and 5.2.
      await page.goto(home);
      const items = page.getByTestId('module-list').getByRole('listitem');
      await expect(items).toHaveCount(modules.length);
      for (const [index, title] of modules.entries()) {
        await expect(items.nth(index)).toContainText(title);
      }
    });
  }

  test('every published English lesson is available in Spanish with no pending or outdated notice', async ({
    page,
  }) => {
    test.fail(); // Module 5's Spanish lessons are added in OpenSpec task 5.1.
    expect(englishLessons.length).toBeGreaterThanOrEqual(10);
    for (const slug of englishLessons) {
      const response = await page.goto(`/es/lessons/${slug}`);
      expect(response?.status(), slug).toBe(200);
      await expect(page.getByTestId('translation-pending-notice'), slug).toHaveCount(0);
      await expect(page.getByTestId('translation-outdated-notice'), slug).toHaveCount(0);
    }
  });
});
