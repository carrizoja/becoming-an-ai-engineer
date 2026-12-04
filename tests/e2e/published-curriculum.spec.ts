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
  ],
  '/es/': [
    'Módulo 0: Fundamentos',
    'Módulo 1: Ingeniería de prompts',
    'Módulo 2: RAG y bases de datos vectoriales',
    'Módulo 3: Frameworks de RAG',
  ],
} as const;

test.describe('Published curriculum', () => {
  for (const [home, modules] of Object.entries(CURRICULUM)) {
    test(`${home} lists exactly Module 0, Module 1, Module 2, and Module 3 in order`, async ({ page }) => {
      // The Spanish home is expected to fail until Module 3 is translated; remove this line in task 5.2.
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
    // Expected to fail until the Module 3 lessons are translated; remove this line in task 5.1.
    test.fail();
    expect(englishLessons.length).toBeGreaterThanOrEqual(10);
    for (const slug of englishLessons) {
      const response = await page.goto(`/es/lessons/${slug}`);
      expect(response?.status(), slug).toBe(200);
      await expect(page.getByTestId('translation-pending-notice'), slug).toHaveCount(0);
      await expect(page.getByTestId('translation-outdated-notice'), slug).toHaveCount(0);
    }
  });
});
