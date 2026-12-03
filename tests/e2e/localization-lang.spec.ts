import { expect, test } from '@playwright/test';

test.describe('Localization routing and html lang declarations', () => {
  test('/lessons/<slug> serves US English and declares lang="en-US"', async ({ page }) => {
    const response = await page.goto('/lessons/what-is-an-llm');
    expect(response?.status()).toBe(200);

    await expect(page.locator('html')).toHaveAttribute('lang', 'en-US');
    await expect(
      page.getByRole('heading', { level: 1, name: 'What an LLM Is' })
    ).toBeVisible();
  });

  test('/es/lessons/<slug> serves Spanish under /es/ and declares lang="es"', async ({ page }) => {
    const response = await page.goto('/es/lessons/what-is-an-llm');
    expect(response?.status()).toBe(200);

    await expect(page.locator('html')).toHaveAttribute('lang', 'es');
    await expect(
      page.getByRole('heading', { level: 1, name: 'Qué es un LLM' })
    ).toBeVisible();
  });

  test('course home and module pages declare en-US on unprefixed paths and es under /es/', async ({
    page,
  }) => {
    await page.goto('/');
    await expect(page.locator('html')).toHaveAttribute('lang', 'en-US');

    const esHomeResponse = await page.goto('/es/');
    expect(esHomeResponse?.status()).toBe(200);
    await expect(page.locator('html')).toHaveAttribute('lang', 'es');

    await page.goto('/modules/foundations');
    await expect(page.locator('html')).toHaveAttribute('lang', 'en-US');

    const esModuleResponse = await page.goto('/es/modules/foundations');
    expect(esModuleResponse?.status()).toBe(200);
    await expect(page.locator('html')).toHaveAttribute('lang', 'es');
  });
});
