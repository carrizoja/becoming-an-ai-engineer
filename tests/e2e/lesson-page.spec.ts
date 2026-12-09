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
    await page.goto('/lessons/serving-the-adapter');

    await expect(page.getByTestId('lesson-module-link')).toHaveAttribute('href', '/modules/fine-tuning');
    await expect(page.getByTestId('lesson-prev-link')).toHaveAttribute(
      'href',
      '/lessons/evaluating-the-fine-tuned-model'
    );
    await expect(page.getByTestId('lesson-next-link')).toHaveCount(0);
  });

  test('the last lesson of one module links to the first lesson of the next', async ({ page }) => {
    await page.goto('/lessons/testing-prompts');

    await expect(page.getByTestId('lesson-next-link')).toHaveAttribute('href', '/lessons/why-rag');

    await page.goto('/lessons/evaluating-rag');

    await expect(page.getByTestId('lesson-next-link')).toHaveAttribute('href', '/lessons/what-a-framework-replaces');

    await page.goto('/lessons/typescript-bridge');

    await expect(page.getByTestId('lesson-next-link')).toHaveAttribute('href', '/lessons/from-tool-call-to-agent-loop');

    await page.goto('/lessons/agent-guardrails');

    await expect(page.getByTestId('lesson-next-link')).toHaveAttribute('href', '/lessons/what-mcp-is');

    await page.goto('/lessons/mcp-security');

    await expect(page.getByTestId('lesson-next-link')).toHaveAttribute('href', '/lessons/tracing-an-agent');

    await page.goto('/lessons/deploying-the-mcp-server');

    await expect(page.getByTestId('lesson-next-link')).toHaveAttribute('href', '/lessons/when-to-fine-tune');
  });
});
