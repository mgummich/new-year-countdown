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

test('the ground shows its texture in both designs', async ({ page }) => {
  const places = { snow: 'Europe/Berlin', sand: 'Africa/Cairo', waves: 'Pacific/Auckland', grass: 'Europe/Rome' };
  const { width, height } = page.viewportSize();
  const setStyle = (selector, property, value) =>
    page.locator(selector).evaluate(
      (element, [name, setting]) => {
        element.style[name] = setting;
      },
      [property, value],
    );
  const pictureOfGround = () => page.screenshot({ clip: { x: 0, y: height - 30, width, height: 30 } });

  await openSite(page, 'en');
  await setStyle('#sky', 'display', 'none'); // Falling snow would differ between two pictures.
  for (const design of ['print', 'doodle']) {
    await page.locator('#design').selectOption(design);
    await expect(page.locator('html')).toHaveAttribute('data-design', design);
    for (const [ground, timeZone] of Object.entries(places)) {
      await startCity(page, timeZone);
      const textured = await pictureOfGround();
      await setStyle('#ground-texture', 'fill', 'none'); // Keeps the outline, which is drawn twice.
      const plain = await pictureOfGround();
      await setStyle('#ground-texture', 'fill', '');
      expect(textured.equals(plain), `${design}: ${ground}`).toBe(false);
      await page.locator('#reset').click();
      await page.locator('#reset').click();
    }
  }
});
