import { expect, test } from '@playwright/test';

test('renders MDX lesson route with semantic landmarks and design tokens', async ({ page }) => {
  await page.goto('/lessons/what-is-an-llm');

  await expect(page.getByRole('banner')).toBeVisible();
  await expect(page.locator('main#main-content')).toBeVisible();
  await expect(page.getByRole('contentinfo')).toBeVisible();
  await expect(page.getByRole('heading', { level: 1, name: 'What an LLM Is' })).toBeVisible();
  await expect(page.getByTestId('lesson-content').locator('pre code').first()).toBeVisible();
});
