import { existsSync } from 'node:fs';
import path from 'node:path';
import { expect, test } from '@playwright/test';

test.describe('Course home page', () => {
  test('lists published modules in ascending order with number, title, summary, and module links', async ({
    page,
  }) => {
    await page.goto('/');

    await expect(page.locator('html')).toHaveAttribute('lang', 'en-US');

    const moduleItems = page.getByTestId('module-list').getByRole('listitem');
    await expect(moduleItems).toHaveCount(2);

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
  });

  test('hides unpublished modules from the home page and does not build their pages', async ({
    page,
  }) => {
    await page.goto('/');

    await expect(page.getByText('RAG Systems')).toHaveCount(0);
    await expect(page.getByText('Module 2')).toHaveCount(0);

    const response = await page.goto('/modules/rag-systems');
    expect(response?.status()).toBe(404);

    expect(existsSync(path.resolve('dist/modules/foundations/index.html'))).toBe(true);
    expect(existsSync(path.resolve('dist/modules/prompt-engineering/index.html'))).toBe(true);
    expect(existsSync(path.resolve('dist/modules/rag-systems/index.html'))).toBe(false);
  });
});
