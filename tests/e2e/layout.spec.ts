import { expect, test } from '@playwright/test';

const PAGES = [
  '/',
  '/es/',
  '/modules/foundations',
  '/es/modules/foundations',
  '/lessons/what-is-an-llm',
  '/es/lessons/what-is-an-llm',
  '/lessons/prompt-anatomy',
  '/es/lessons/prompt-anatomy',
];

for (const width of [375, 1280]) {
  for (const url of PAGES) {
    test(`${url} has no horizontal overflow at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(url);
      await page.evaluate(() => document.fonts.ready);

      const overflow = await page.evaluate(() => {
        const root = document.documentElement;
        return root.scrollWidth - root.clientWidth;
      });
      expect(overflow).toBeLessThanOrEqual(0);
    });
  }
}

test('loads the self-hosted type families', async ({ page }) => {
  await page.goto('/lessons/prompt-anatomy');
  await page.evaluate(() => document.fonts.ready);
  const loaded = await page.evaluate(() =>
    ['Newsreader', 'Atkinson Hyperlegible', 'IBM Plex Mono'].map((family) =>
      [...document.fonts].some((face) => face.family.replace(/"/g, '').startsWith(family) && face.status === 'loaded')
    )
  );
  expect(loaded).toEqual([true, true, true]);
});
