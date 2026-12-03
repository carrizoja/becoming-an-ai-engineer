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

    const expected = [
      ['Prompt Anatomy', 'prompt-anatomy', '6 min read'],
      ['Few-Shot Prompting', 'few-shot-prompting', '6 min read'],
      ['Structured Output', 'structured-output', '6 min read'],
      ['Tool Calling Basics', 'tool-calling-basics', '6 min read'],
      ['Testing Prompts', 'testing-prompts', '6 min read'],
    ];
    const lessonItems = page.getByTestId('lesson-list').getByRole('listitem');
    await expect(lessonItems).toHaveCount(expected.length);

    for (const [index, [title, slug, readingTime]] of expected.entries()) {
      const item = lessonItems.nth(index);
      await expect(item).toContainText(title);
      await expect(item).toContainText(readingTime);
      await expect(item.getByRole('link', { name: new RegExp(title) })).toHaveAttribute(
        'href',
        `/lessons/${slug}`
      );
    }
  });
});
