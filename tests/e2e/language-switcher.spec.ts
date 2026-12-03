import { expect, test } from '@playwright/test';

test.describe('Language switcher', () => {
  test('switching on a translated lesson keeps the same lesson', async ({ page }) => {
    await page.goto('/lessons/what-is-an-llm');
    await page.getByTestId('language-switcher').click();

    await expect(page).toHaveURL(/\/es\/lessons\/what-is-an-llm\/?$/);
    await expect(page.locator('html')).toHaveAttribute('lang', 'es');
  });

  test('switching on an untranslated lesson lands on the Spanish course home', async ({ page }) => {
    await page.goto('/lessons/tokens-and-context-windows');
    await page.getByTestId('language-switcher').click();

    await expect(page).toHaveURL(/\/es\/?$/);
    await expect(page.locator('html')).toHaveAttribute('lang', 'es');
  });

  test('switching back from a Spanish lesson returns to the same English lesson', async ({
    page,
  }) => {
    await page.goto('/es/lessons/what-is-an-llm');
    await page.getByTestId('language-switcher').click();

    await expect(page).toHaveURL(/\/lessons\/what-is-an-llm\/?$/);
    await expect(page.locator('html')).toHaveAttribute('lang', 'en-US');
  });
});
