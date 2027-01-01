import { languages } from '../../public/js/interface/i18n.js';
import { cities } from '../../public/js/scenery/cities.js';
import { setupProblems, stageProblems, toolbarProblems } from './layout.js';
import { celebrate, expect, NOW, openSite, startCity, test } from './site.js';

test.beforeEach(({ page }) => page.clock.setFixedTime(NOW));

const scenery = (page) => page.locator('#scenery').evaluate((element) => element.innerHTML);
const paper = (page) => page.locator('body').evaluate((body) => getComputedStyle(body).backgroundColor);

async function chooseDoodle(page) {
  await page.locator('#design').selectOption('doodle');
  await expect(page.locator('html')).toHaveAttribute('data-design', 'doodle');
}

test('the print comes first and can be swapped for the doodle and back', async ({ page }) => {
  await openSite(page, 'en');
  await expect(page.locator('#design')).toHaveValue('print');
  const print = { scenery: await scenery(page), paper: await paper(page) };
  await chooseDoodle(page);
  expect(await scenery(page)).not.toBe(print.scenery);
  expect(await paper(page)).not.toBe(print.paper);
  await page.locator('#design').selectOption('print');
  await expect(page.locator('html')).toHaveAttribute('data-design', 'print');
  expect({ scenery: await scenery(page), paper: await paper(page) }).toEqual(print);
});

test('the chosen design survives a reload', async ({ page }) => {
  await openSite(page, 'en');
  await chooseDoodle(page);
  const village = await scenery(page);
  await page.reload();
  await expect(page.locator('#design')).toHaveValue('doodle');
  expect(await scenery(page)).toBe(village);
});

test('keeps the print when the doodle cannot be loaded', async ({ page }) => {
  await page.route('**/scenery/doodle/scenes.js', (route) => route.abort());
  await openSite(page, 'en');
  await page.locator('#design').selectOption('doodle');
  await expect(page.locator('#design')).toHaveValue('print');
  await expect(page.locator('html')).toHaveAttribute('data-design', 'print');
});

test('a countdown can start while the saved design is still loading', async ({ page }) => {
  await openSite(page, 'en');
  await chooseDoodle(page);
  const { promise: isReleased, resolve: release } = Promise.withResolvers();
  await page.route('**/scenery/doodle/scenes.js', async (route) => {
    await isReleased;
    await route.continue();
  });
  const isRequested = page.waitForRequest('**/scenery/doodle/scenes.js');
  await page.reload({ waitUntil: 'commit' });
  await isRequested;
  await page.locator('#presets button').first().click();
  await expect(page.locator('#countdown')).toBeVisible();
  const print = await scenery(page);

  release();
  await expect(page.locator('html')).toHaveAttribute('data-design', 'doodle');
  await expect.poll(() => scenery(page)).not.toBe(print);
  await expect(page.locator('#countdown')).toBeVisible();
});

test('the layout holds in every language', async ({ page }) => {
  for (const language of languages) {
    await openSite(page, language);
    await chooseDoodle(page);
    expect({ language, setup: await setupProblems(page), toolbar: await toolbarProblems(page) }).toEqual({
      language,
      setup: [],
      toolbar: [],
    });
  }
  await page.locator('#presets button').first().click();
  expect(await stageProblems(page, 'countdown')).toEqual([]);
  await celebrate(page);
  expect(await stageProblems(page, 'celebration')).toEqual([]);
});

test('every city has its doodle', async ({ page }) => {
  await openSite(page, 'en');
  await chooseDoodle(page);
  const scenes = new Set([await scenery(page)]);
  for (const timeZone of Object.keys(cities)) {
    await startCity(page, timeZone);
    scenes.add(await scenery(page));
    expect({ timeZone, problems: await stageProblems(page, 'countdown') }).toEqual({ timeZone, problems: [] });
    await page.locator('#reset').click();
    await page.locator('#reset').click();
  }
  expect(scenes.size).toBe(Object.keys(cities).length + 1);
});
