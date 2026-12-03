import { expect, test } from '@playwright/test';

test.describe('Course home page', () => {
  test('lists published modules in ascending order with number, title, summary, and module links', async ({
    page,
  }) => {
    // Expected to fail until the Module 3 page exists; remove this line in task 4.1.
    test.fail();
    await page.goto('/');

    await expect(page.locator('html')).toHaveAttribute('lang', 'en-US');

    const moduleItems = page.getByTestId('module-list').getByRole('listitem');
    await expect(moduleItems).toHaveCount(4);

    await expect(moduleItems.nth(0)).toContainText('Module 0: Foundations');
    await expect(moduleItems.nth(0)).toContainText(
      'Build accurate mental models of large language models'
    );
    await expect(
      moduleItems.nth(0).getByRole('link', { name: 'Module 0: Foundations' })
    ).toHaveAttribute('href', '/modules/foundations');

    await expect(moduleItems.nth(1)).toContainText('Module 1: Prompt Engineering');
    await expect(moduleItems.nth(1)).toContainText(
      'Structure instructions, few-shot examples, schemas'
    );
    await expect(
      moduleItems.nth(1).getByRole('link', { name: 'Module 1: Prompt Engineering' })
    ).toHaveAttribute('href', '/modules/prompt-engineering');

    await expect(moduleItems.nth(2)).toContainText('Module 2: RAG & Vector Databases');
    await expect(
      moduleItems.nth(2).getByRole('link', { name: 'Module 2: RAG & Vector Databases' })
    ).toHaveAttribute('href', '/modules/rag-and-vector-databases');

    await expect(moduleItems.nth(3)).toContainText('Module 3: RAG Frameworks');
    await expect(
      moduleItems.nth(3).getByRole('link', { name: 'Module 3: RAG Frameworks' })
    ).toHaveAttribute('href', '/modules/rag-frameworks');
  });
});
