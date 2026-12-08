import { expect, test, type Page } from '@playwright/test';

const PROGRESS_KEY = 'ai-engineer-course:progress';

async function complete(page: Page, ...slugs: string[]) {
  await page.evaluate(
    ([key, list]) => {
      const completed = Object.fromEntries(list.map((slug) => [slug, '2026-12-08T10:00:00.000Z']));
      localStorage.setItem(key, JSON.stringify({ version: 1, completed }));
    },
    [PROGRESS_KEY, slugs] as const
  );
}

function overall(page: Page) {
  return page.getByRole('region', { name: 'Course progress' });
}

test.describe('Progress dashboard', () => {
  test('a new learner sees 0 completed and continues at the first lesson', async ({ page }) => {
    await page.goto('/progress');

    await expect(page).toHaveTitle('My progress | Becoming an AI Engineer');
    await expect(page.getByRole('heading', { level: 1, name: 'My progress' })).toBeVisible();
    await expect(overall(page)).toContainText(/^.*0 of \d+ lessons completed/);
    await expect(page.getByRole('link', { name: 'Continue: What an LLM Is' })).toHaveAttribute(
      'href',
      '/lessons/what-is-an-llm'
    );
    await expect(page.getByText('Your progress is kept in this browser only.', { exact: false })).toBeVisible();

    const modules = page.getByRole('list', { name: 'By module' }).getByRole('listitem');
    await expect(modules.first()).toContainText('Module 0: Foundations');
    await expect(modules.first()).toContainText(/0 of \d+/);
  });

  test('a partial learner sees per-module counts and continues at the first lesson not completed', async ({
    page,
  }) => {
    await page.goto('/progress');
    await complete(page, 'what-is-an-llm');
    await page.reload();

    await expect(overall(page)).toContainText(/1 of \d+ lessons completed/);
    const foundations = page.getByRole('list', { name: 'By module' }).getByRole('listitem').first();
    await expect(foundations).toContainText(/1 of \d+/);
    await expect(foundations.getByRole('link', { name: 'Module 0: Foundations' })).toHaveAttribute(
      'href',
      '/modules/foundations'
    );
    await expect(page.getByRole('link', { name: 'Continue: Tokens and Context Windows' })).toHaveAttribute(
      'href',
      '/lessons/tokens-and-context-windows'
    );
  });

  test('a lesson marked complete shows on the dashboard', async ({ page }) => {
    await page.goto('/lessons/what-is-an-llm');
    await page.getByTestId('lesson-completion').getByRole('button', { name: 'Mark as complete' }).click();

    await page.getByTestId('progress-nav-link').click();

    await expect(page).toHaveURL(/\/progress$/);
    await expect(overall(page)).toContainText(/1 of \d+ lessons completed/);
  });

  test('reset clears progress after confirmation', async ({ page }) => {
    await page.goto('/progress');
    await complete(page, 'what-is-an-llm');
    await page.reload();

    await page.getByRole('button', { name: 'Reset progress' }).click();
    const dialog = page.getByRole('dialog', { name: 'Reset all progress?' });
    await expect(dialog).toBeVisible();
    await dialog.getByRole('button', { name: 'Reset' }).click();

    await expect(dialog).toHaveCount(0);
    await expect(overall(page)).toContainText(/0 of \d+ lessons completed/);
    expect(await page.evaluate((key) => localStorage.getItem(key), PROGRESS_KEY)).toBeNull();
  });

  test('cancelling the reset changes nothing', async ({ page }) => {
    await page.goto('/progress');
    await complete(page, 'what-is-an-llm');
    await page.reload();

    await page.getByRole('button', { name: 'Reset progress' }).click();
    await page.getByRole('dialog').getByRole('button', { name: 'Cancel' }).click();

    await expect(page.getByRole('dialog')).toHaveCount(0);
    await expect(overall(page)).toContainText(/1 of \d+ lessons completed/);
    await expect(page.getByRole('button', { name: 'Reset progress' })).toBeFocused();
  });

  test('Escape closes the reset dialog without resetting', async ({ page }) => {
    await page.goto('/progress');
    await complete(page, 'what-is-an-llm');
    await page.reload();

    await page.getByRole('button', { name: 'Reset progress' }).click();
    await expect(page.getByRole('dialog')).toBeVisible();
    await page.keyboard.press('Escape');

    await expect(page.getByRole('dialog')).toHaveCount(0);
    await expect(overall(page)).toContainText(/1 of \d+ lessons completed/);
  });

  test('the header link on a Spanish page opens the Spanish dashboard', async ({ page }) => {
    await page.goto('/es/');

    const link = page.getByTestId('progress-nav-link');
    await expect(link).toHaveText('Mi progreso');
    await link.click();

    await expect(page).toHaveURL(/\/es\/progress$/);
    await expect(page.locator('html')).toHaveAttribute('lang', 'es');
    await expect(page.getByRole('heading', { level: 1, name: 'Mi progreso' })).toBeVisible();
    await expect(page.getByRole('region', { name: 'Progreso del curso' })).toContainText(/0 de \d+ lecciones completadas/);
    await expect(page.getByTestId('progress-nav-link')).toHaveAttribute('aria-current', 'page');
  });

  test('the language switcher moves between the two dashboards', async ({ page }) => {
    await page.goto('/progress');

    await page.getByTestId('language-switcher').click();

    await expect(page).toHaveURL(/\/es\/progress$/);
  });
});

test.describe('Progress dashboard without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('says JavaScript is needed and still lists the modules', async ({ page, request }) => {
    // Playwright disables script execution, but Chromium still parses <noscript> as if scripts
    // were on, so the message is checked in the HTML the server sends.
    const html = await (await request.get('/progress')).text();
    expect(html).toMatch(/<noscript>\s*<p[^>]*>Turn on JavaScript to see your progress\.<\/p>\s*<\/noscript>/);

    await page.goto('/progress');
    await expect(page.getByRole('link', { name: 'Module 0: Foundations' })).toBeVisible();
    await expect(page.getByRole('link', { name: /^Continue/ })).toHaveCount(0);
  });
});
