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
    'Module 6: LLMOps',
    'Module 7: Fine-tuning',
  ],
  '/es/': [
    'Módulo 0: Fundamentos',
    'Módulo 1: Ingeniería de prompts',
    'Módulo 2: RAG y bases de datos vectoriales',
    'Módulo 3: Frameworks de RAG',
    'Módulo 4: Agentes de IA',
    'Módulo 5: Protocolo de Contexto de Modelo (MCP)',
    'Módulo 6: LLMOps',
    'Módulo 7: Ajuste fino',
  ],
} as const;

test.describe('Published curriculum', () => {
  for (const [home, modules] of Object.entries(CURRICULUM)) {
    test(`${home} lists exactly Module 0 through Module 7 in order`, async ({ page }) => {
      // The Spanish home lists Module 7 by its Spanish title only after task 5.2; remove this line then.
      test.fail(home === '/es/');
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
    test.fail(); // Module 7's lessons are translated in OpenSpec tasks 5.1-5.2.
    expect(englishLessons.length).toBeGreaterThanOrEqual(10);
    for (const slug of englishLessons) {
      const response = await page.goto(`/es/lessons/${slug}`);
      expect(response?.status(), slug).toBe(200);
      await expect(page.getByTestId('translation-pending-notice'), slug).toHaveCount(0);
      await expect(page.getByTestId('translation-outdated-notice'), slug).toHaveCount(0);
    }
  });
});
