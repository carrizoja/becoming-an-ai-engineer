import { expect, test } from '@playwright/test';

test.describe('Module page', () => {
  test('lists published lessons of Module 1 in defined order with titles, links, and reading times', async ({
    page,
  }) => {
    await page.goto('/modules/prompt-engineering');

    await expect(page.locator('html')).toHaveAttribute('lang', 'en-US');
    await expect(
      page.getByRole('heading', { level: 1, name: 'Module 1: Prompt Engineering' })
    ).toBeVisible();

    const lessonItems = page.getByTestId('lesson-list').getByRole('listitem');
    await expect(lessonItems).toHaveCount(2);

    await expect(lessonItems.nth(0)).toContainText('Prompt Anatomy');
    await expect(lessonItems.nth(0)).toContainText('7 min read');
    await expect(
      lessonItems.nth(0).getByRole('link', { name: /Prompt Anatomy/ })
    ).toHaveAttribute('href', '/lessons/prompt-anatomy');

    await expect(lessonItems.nth(1)).toContainText('Few-Shot Prompting');
    await expect(lessonItems.nth(1)).toContainText('9 min read');
    await expect(
      lessonItems.nth(1).getByRole('link', { name: /Few-Shot Prompting/ })
    ).toHaveAttribute('href', '/lessons/few-shot-prompting');
  });
});
