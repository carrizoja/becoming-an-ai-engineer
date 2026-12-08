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

function lessonItem(page: Page, title: RegExp) {
  return page.getByTestId('lesson-list').getByRole('listitem').filter({ has: page.getByRole('link', { name: title }) });
}

function moduleItem(page: Page, name: string) {
  return page.getByTestId('module-list').getByRole('listitem').filter({ has: page.getByRole('link', { name }) });
}

test.describe('Completion on course pages', () => {
  test('the module page marks completed lessons only', async ({ page }) => {
    await page.goto('/modules/foundations');
    await complete(page, 'what-is-an-llm');
    await page.reload();

    await expect(lessonItem(page, /What an LLM Is/).getByText('Completed')).toBeVisible();
    await expect(lessonItem(page, /Tokens and Context Windows/).getByText('Completed')).toBeHidden();
  });

  test('a lesson marked complete shows on its module page', async ({ page }) => {
    await page.goto('/lessons/what-is-an-llm');
    await page.getByTestId('lesson-completion').getByRole('button', { name: 'Mark as complete' }).click();

    await page.getByTestId('lesson-module-link').click();

    await expect(lessonItem(page, /What an LLM Is/).getByText('Completed')).toBeVisible();
  });

  test('the Spanish module page marks a lesson completed in English', async ({ page }) => {
    await page.goto('/es/modules/foundations');
    await complete(page, 'what-is-an-llm');
    await page.reload();

    const items = page.getByTestId('lesson-list').getByRole('listitem');
    await expect(items.first().getByText('Completada')).toBeVisible();
    await expect(items.nth(1).getByText('Completada')).toBeHidden();
  });

  test('the course home shows each module’s completed and total counts', async ({ page }) => {
    await page.goto('/');
    const prompting = moduleItem(page, 'Module 1: Prompt Engineering');
    await expect(prompting).toContainText(/0 of \d+ lessons completed/);

    await complete(page, 'prompt-anatomy', 'few-shot-prompting');
    await page.reload();

    await expect(prompting).toContainText(/2 of \d+ lessons completed/);
    await expect(moduleItem(page, 'Module 0: Foundations')).toContainText(/0 of \d+ lessons completed/);
  });

  test('the Spanish course home shows the counts in Spanish', async ({ page }) => {
    await page.goto('/es/');
    await complete(page, 'prompt-anatomy', 'few-shot-prompting');
    await page.reload();

    await expect(page.getByTestId('module-list').getByRole('listitem').nth(1)).toContainText(
      /2 de \d+ lecciones completadas/
    );
  });
});

test.describe('Course pages without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('show each module’s total and no completion marks', async ({ page }) => {
    await page.goto('/');
    const foundations = moduleItem(page, 'Module 0: Foundations');
    await expect(foundations).toContainText(/\d+ lessons\s*$/);
    await expect(foundations).not.toContainText('completed');

    await page.goto('/modules/foundations');
    await expect(page.getByTestId('lesson-list').getByText('Completed').filter({ visible: true })).toHaveCount(0);
  });
});
