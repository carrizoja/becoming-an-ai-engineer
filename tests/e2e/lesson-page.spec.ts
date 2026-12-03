import { existsSync } from 'node:fs';
import path from 'node:path';
import { expect, test } from '@playwright/test';

test.describe('Lesson page navigation', () => {
  test('first lesson of Module 0 shows no previous link, links to Module 0, and links to next lesson', async ({
    page,
  }) => {
    await page.goto('/lessons/what-is-an-llm');

    await expect(page.locator('html')).toHaveAttribute('lang', 'en-US');
    await expect(
      page.getByRole('heading', { level: 1, name: 'What an LLM Is' })
    ).toBeVisible();
    await expect(page.getByTestId('lesson-content')).toContainText(
      'probability distribution over the next token'
    );

    await expect(page.getByTestId('lesson-module-link')).toHaveAttribute(
      'href',
      '/modules/foundations'
    );
    await expect(page.getByTestId('lesson-module-link')).toContainText('Module 0: Foundations');

    await expect(page.getByTestId('lesson-prev-link')).toHaveCount(0);
    await expect(page.getByTestId('lesson-next-link')).toHaveAttribute(
      'href',
      '/lessons/tokens-and-context-windows'
    );
    await expect(page.getByTestId('lesson-next-link')).toContainText(
      'Tokens and Context Windows'
    );
  });

  test('last lesson of Module 0 points its next link to the first lesson of Module 1', async ({
    page,
  }) => {
    await page.goto('/lessons/local-models-with-ollama');

    await expect(page.getByTestId('lesson-module-link')).toHaveAttribute(
      'href',
      '/modules/foundations'
    );
    await expect(page.getByTestId('lesson-prev-link')).toHaveAttribute(
      'href',
      '/lessons/provider-agnostic-api'
    );
    await expect(page.getByTestId('lesson-next-link')).toHaveAttribute(
      'href',
      '/lessons/prompt-anatomy'
    );
    await expect(page.getByTestId('lesson-next-link')).toContainText('Prompt Anatomy');
  });

  test('last lesson of the last published module shows no next link and excludes unpublished lessons', async ({
    page,
  }) => {
    await page.goto('/lessons/testing-prompts');

    await expect(page.getByTestId('lesson-module-link')).toHaveAttribute(
      'href',
      '/modules/prompt-engineering'
    );
    await expect(page.getByTestId('lesson-prev-link')).toHaveAttribute(
      'href',
      '/lessons/tool-calling-basics'
    );
    await expect(page.getByTestId('lesson-next-link')).toHaveCount(0);

    const draftResponse = await page.goto('/lessons/rag-architecture');
    expect(draftResponse?.status()).toBe(404);
    expect(existsSync(path.resolve('dist/lessons/rag-architecture/index.html'))).toBe(false);
  });
});
