import { expect, test, type Page, type Request } from '@playwright/test';

const PROGRESS_KEY = 'ai-engineer-course:progress';

/**
 * What would identify progress data in a request. Lesson slugs are not used: they appear in
 * ordinary page URLs. The storage key, the exact stored dates, and the stored value are.
 */
async function progressMarkers(page: Page): Promise<string[]> {
  const raw = await page.evaluate((key) => localStorage.getItem(key), PROGRESS_KEY);
  if (raw === null) return [PROGRESS_KEY];
  const dates = Object.values(JSON.parse(raw).completed as Record<string, string>);
  return [PROGRESS_KEY, raw, encodeURIComponent(raw), ...dates, ...dates.map(encodeURIComponent)];
}

function carriesAny(request: Request, markers: readonly string[]): boolean {
  const parts = [request.url(), Object.values(request.headers()).join('\n'), request.postData() ?? ''];
  return parts.some((part) => markers.some((marker) => part.includes(marker)));
}

async function markComplete(page: Page, path: string, button = 'Mark as complete', done = 'Completed ✓') {
  await page.goto(path);
  const control = page.getByTestId('lesson-completion');
  await control.getByRole('button', { name: button }).click();
  await expect(control.getByRole('status')).toHaveText(done);
}

test.describe('Progress privacy', () => {
  test('no request carries progress data while marking lessons and using the dashboard', async ({
    page,
    baseURL,
  }) => {
    const requests: Request[] = [];
    page.on('request', (request) => requests.push(request));

    await markComplete(page, '/lessons/what-is-an-llm');
    await markComplete(page, '/es/lessons/tokens-and-context-windows', 'Marcar como completada', 'Completada ✓');
    await page.goto('/progress');
    await expect(page.getByRole('region', { name: 'Course progress' })).toContainText(/2 of \d+ lessons completed/);
    const markers = await progressMarkers(page);
    await page.goto('/es/progress');
    await page.getByRole('button', { name: 'Reiniciar progreso' }).click();
    await page.getByRole('dialog').getByRole('button', { name: 'Reiniciar' }).click();
    await expect(page.getByRole('region', { name: 'Progreso del curso' })).toContainText(/0 de \d+/);

    expect(markers.length).toBeGreaterThan(1);
    expect(requests.length).toBeGreaterThan(0);
    expect(requests.filter((request) => carriesAny(request, markers)).map((r) => r.url())).toEqual([]);
    // Nothing leaves the site, and no cookie is set or sent.
    const origin = new URL(baseURL ?? 'http://localhost:4321').origin;
    expect(requests.map((r) => new URL(r.url()).origin).filter((o) => o !== origin)).toEqual([]);
    expect(requests.filter((r) => 'cookie' in r.headers()).map((r) => r.url())).toEqual([]);
    expect(await page.context().cookies()).toEqual([]);
  });

  test('the check above catches a request that does carry progress data', async ({ page }) => {
    const requests: Request[] = [];
    page.on('request', (request) => requests.push(request));
    await markComplete(page, '/lessons/what-is-an-llm');
    const markers = await progressMarkers(page);

    // A deliberate leak, to prove the detector is not vacuous.
    await page.evaluate(async (key) => {
      await fetch(`/?leak=${encodeURIComponent(localStorage.getItem(key) ?? '')}`);
    }, PROGRESS_KEY);

    await expect.poll(() => requests.filter((request) => carriesAny(request, markers)).length).toBe(1);
  });
});
