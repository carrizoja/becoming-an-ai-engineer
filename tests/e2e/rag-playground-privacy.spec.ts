import { expect, test, type Page, type Request } from '@playwright/test';

const KEY = 'sk-e2e-rag-secret-key-9876543210';
const LESSON = '/lessons/retrieval-pipeline-by-hand';

/** Scrolls to the retrieval playground and waits until React has hydrated it. */
async function openRagPlayground(page: Page) {
  const playground = page.getByTestId('rag-playground');
  await playground.scrollIntoViewIfNeeded();
  await expect(page.locator('astro-island[component-url*="RagPlayground"]')).not.toHaveAttribute(
    'ssr',
    /.*/,
  );
  return playground;
}

function carriesKey(request: Request): boolean {
  const headers = Object.values(request.headers()).join('\n');
  return [request.url(), headers, request.postData() ?? ''].some((part) => part.includes(KEY));
}

/** Rejects every OpenAI call with an error that echoes the key back. */
async function rejectOpenAi(page: Page) {
  await page.route('https://api.openai.com/**', (route) =>
    route.fulfill({
      status: 401,
      contentType: 'application/json',
      headers: { 'access-control-allow-origin': '*' },
      body: JSON.stringify({ error: { message: `Incorrect API key provided: ${KEY}` } }),
    }),
  );
}

test.describe('Retrieval playground key privacy', () => {
  test('sends the API key only to the selected provider, when building the index', async ({
    page,
  }) => {
    const requests: Request[] = [];
    page.on('request', (request) => requests.push(request));
    await rejectOpenAi(page);

    await page.goto(LESSON);
    const playground = await openRagPlayground(page);
    await playground.getByLabel('Provider').selectOption('openai');
    await playground.getByLabel('API key').fill(KEY);
    await playground.getByRole('button', { name: 'Build index' }).click();

    await expect.poll(() => requests.filter(carriesKey).length).toBeGreaterThan(0);
    const withKey = requests.filter(carriesKey);
    expect(withKey.every((request) => request.url().startsWith('https://api.openai.com/'))).toBe(
      true,
    );
    expect(withKey.every((request) => request.headers()['authorization'] === `Bearer ${KEY}`)).toBe(
      true,
    );
  });

  test('a provider error that echoes the key reaches neither the console nor the page HTML', async ({
    page,
  }) => {
    const messages: string[] = [];
    page.on('console', (message) => messages.push(message.text()));
    await rejectOpenAi(page);

    await page.goto(LESSON);
    const playground = await openRagPlayground(page);
    await playground.getByLabel('Provider').selectOption('openai');
    await playground.getByLabel('API key').fill(KEY);
    await playground.getByRole('button', { name: 'Build index' }).click();
    await expect(playground.getByRole('alert')).toContainText('rejected your API key');

    expect(messages.some((text) => text.includes(KEY))).toBe(false);
    expect(await page.content()).not.toContain(KEY);
  });
});
