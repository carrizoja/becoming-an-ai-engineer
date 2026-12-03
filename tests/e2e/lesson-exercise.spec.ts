import { expect, test } from '@playwright/test';

test.describe('Lesson exercise section', () => {
  test('renders repository link and supported LLM access paths when a lesson declares an exercise', async ({
    page,
  }) => {
    await page.goto('/lessons/tokens-and-context-windows');

    const exerciseSection = page.getByTestId('lesson-exercise');
    await expect(exerciseSection).toBeVisible();
    await expect(
      exerciseSection.getByRole('heading', { level: 2, name: 'Hands-On Exercise' })
    ).toBeVisible();
    await expect(page.getByTestId('exercise-repo-link')).toHaveAttribute(
      'href',
      'https://github.com/carrizoja/becoming-an-ai-engineer-labs/tree/main/module-00-foundations/02-tokens-and-context-windows'
    );
    await expect(page.getByTestId('exercise-access-paths')).toHaveText(
      'Local Ollama and own API key'
    );

    await page.goto('/lessons/local-models-with-ollama');
    await expect(page.getByTestId('exercise-access-paths')).toHaveText('Local Ollama');
  });

});
