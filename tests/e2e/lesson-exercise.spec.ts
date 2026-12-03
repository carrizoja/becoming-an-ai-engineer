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
      'https://github.com/ai-engineer-course/labs/tree/main/module-00-foundations/02-tokens-and-context-windows'
    );
    await expect(page.getByTestId('exercise-access-paths')).toHaveText(
      'Local Ollama and own API key'
    );

    await page.goto('/lessons/prompt-anatomy');
    await expect(page.getByTestId('exercise-access-paths')).toHaveText('Local Ollama');

    await page.goto('/lessons/few-shot-prompting');
    await expect(page.getByTestId('exercise-access-paths')).toHaveText('Own API key');
  });

  test('omits the exercise section completely when a lesson declares no exercise', async ({
    page,
  }) => {
    await page.goto('/lessons/what-is-an-llm');

    await expect(page.getByTestId('lesson-exercise')).toHaveCount(0);
    await expect(page.getByRole('heading', { name: 'Hands-On Exercise' })).toHaveCount(0);
  });
});
