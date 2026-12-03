import { readdirSync } from 'node:fs';
import { expect, test } from '@playwright/test';

const englishLessons = readdirSync('src/content/lessons/en')
  .filter((file) => file.endsWith('.mdx') && file !== 'rag-architecture.mdx')
  .map((file) => file.replace(/\.mdx$/, ''));

test.describe('Launch build', () => {
  for (const [home, modules] of [
    ['/', ['Module 0: Foundations', 'Module 1: Prompt Engineering']],
    ['/es/', ['Módulo 0: Fundamentos', 'Módulo 1: Ingeniería de prompts']],
  ] as const) {
    test(`${home} lists exactly Module 0 and Module 1`, async ({ page }) => {
      await page.goto(home);
      const items = page.getByTestId('module-list').getByRole('listitem');
      await expect(items).toHaveCount(2);
      await expect(items.nth(0)).toContainText(modules[0]);
      await expect(items.nth(1)).toContainText(modules[1]);
    });
  }

  test('every launch lesson is available in Spanish with no pending or outdated notice', async ({
    page,
  }) => {
    expect(englishLessons.length).toBeGreaterThanOrEqual(10);
    for (const slug of englishLessons) {
      const response = await page.goto(`/es/lessons/${slug}`);
      expect(response?.status(), slug).toBe(200);
      await expect(page.getByTestId('translation-pending-notice'), slug).toHaveCount(0);
      await expect(page.getByTestId('translation-outdated-notice'), slug).toHaveCount(0);
    }
  });
});
