import { expect, test, type Page } from '@playwright/test';

const PROGRESS_KEY = 'ai-engineer-course:progress';

async function storedSlugs(page: Page): Promise<string[]> {
  return page.evaluate((key) => {
    const raw = localStorage.getItem(key);
    return raw === null ? [] : Object.keys(JSON.parse(raw).completed);
  }, PROGRESS_KEY);
}

test.describe('Mark a lesson as complete', () => {
  test('completion persists after a reload', async ({ page }) => {
    await page.goto('/lessons/what-is-an-llm');
    const control = page.getByTestId('lesson-completion');

    await control.getByRole('button', { name: 'Mark as complete' }).click();

    await expect(control.getByRole('status')).toHaveText('Completed ✓');
    expect(await storedSlugs(page)).toEqual(['what-is-an-llm']);

    await page.reload();
    await expect(control.getByRole('status')).toHaveText('Completed ✓');
    await expect(control.getByRole('button', { name: 'Undo' })).toBeVisible();
  });

  test('completion carries from an English lesson to its Spanish page', async ({ page }) => {
    await page.goto('/lessons/what-is-an-llm');
    await page.getByTestId('lesson-completion').getByRole('button', { name: 'Mark as complete' }).click();
    await expect(page.getByTestId('lesson-completion').getByRole('status')).toHaveText('Completed ✓');

    await page.goto('/es/lessons/what-is-an-llm');

    const control = page.getByTestId('lesson-completion');
    await expect(control).toHaveAccessibleName('Progreso de la lección');
    await expect(control.getByRole('status')).toHaveText('Completada ✓');
    await expect(control.getByRole('button', { name: 'Deshacer' })).toBeVisible();
  });

  test('undo clears the completion', async ({ page }) => {
    await page.goto('/lessons/what-is-an-llm');
    const control = page.getByTestId('lesson-completion');
    await control.getByRole('button', { name: 'Mark as complete' }).click();
    await expect(control.getByRole('status')).toHaveText('Completed ✓');

    await control.getByRole('button', { name: 'Undo' }).click();

    await expect(control.getByRole('button', { name: 'Mark as complete' })).toBeEnabled();
    await expect(control.getByRole('status')).toHaveText('');
    expect(await storedSlugs(page)).toEqual([]);

    await page.reload();
    await expect(control.getByRole('button', { name: 'Mark as complete' })).toBeEnabled();
  });
});
