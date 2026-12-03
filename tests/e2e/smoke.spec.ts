import { expect, test } from '@playwright/test';

test('renders sample MDX page with Tailwind styles and hydrates React island', async ({ page }) => {
  await page.goto('/sample');

  await expect(page.getByRole('heading', { level: 1, name: 'Sample MDX Integration Page' })).toBeVisible();
  await expect(page.getByTestId('tailwind-mdx-intro')).toBeVisible();

  const island = page.locator('astro-island');
  await expect(island).not.toHaveAttribute('ssr', /.*/);

  const status = page.getByTestId('island-status');
  await expect(status).toHaveText('Ready to verify interactive island hydration.');

  await page.getByRole('button', { name: 'Run interactive check' }).click();
  await expect(status).toHaveText('Interactive checks completed: 1');
});
