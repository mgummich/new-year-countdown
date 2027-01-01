import { config } from '../../public/js/config.js';
import { translations } from '../translations.js';
import { expect, NOW, openSite, startCity, test } from './site.js';

const html = (page) => page.locator('html');
const secondGreeting = (page) => page.locator('#second-greeting');
const languageFile = (language) => `**/languages/${language}.js`;
const makeUnavailable = (page, language) => page.route(languageFile(language), (route) => route.abort());

const reconnect = (page) => page.evaluate(() => dispatchEvent(new Event('online')));

/** Holds the file of a language back. The returned function delivers it and waits until the page could react. */
async function holdBack(page, language) {
  const { promise: released, resolve: release } = Promise.withResolvers();
  await page.route(languageFile(language), async (route) => {
    await released;
    await route.continue();
  });
  return async () => {
    const arrival = page.waitForResponse(languageFile(language));
    release();
    await (await arrival).finished();
    await page.waitForTimeout(200); // Some tests expect no reaction, which cannot be waited for.
  };
}

test.beforeEach(({ page }) => page.clock.setFixedTime(NOW));

test.describe('a visitor from Brussels who speaks French', () => {
  test.use({ locale: 'fr-CA', timezoneId: 'Europe/Brussels' });

  test('gets their language and a city that shares both', async ({ page }) => {
    await page.goto('./');
    await expect(page.locator('#language')).toHaveValue('fr');
    await expect(page.locator('#city')).toHaveValue('Europe/Paris');
  });
});

test('the chosen language is remembered and beats the one in the address', async ({ page }) => {
  await openSite(page, 'el');
  await page.locator('#language').selectOption('ar');
  await expect(html(page)).toHaveAttribute('lang', 'ar');
  await page.reload();
  await expect(page.locator('#language')).toHaveValue('ar');
});

test('only the language on display is loaded', async ({ page }) => {
  const loaded = [];
  page.on('request', (request) => loaded.push(request.url().match(/languages\/(\w+)\.js/)?.[1]));
  await openSite(page, 'de');
  expect(loaded.filter(Boolean)).toEqual(['de']);
});

test('a slow language does not hold up the countdown of a city', async ({ page }) => {
  await openSite(page, 'de');
  const deliver = await holdBack(page, 'ja');
  await startCity(page, 'Asia/Tokyo');
  await expect(page.locator('#clock')).toBeVisible();
  await expect(secondGreeting(page)).toHaveText('');

  await deliver();
  await expect(secondGreeting(page)).toHaveText(translations.ja.happyNewYear);
  await expect(html(page)).toHaveAttribute('lang', 'de');
});

test('a greeting that arrives after a reset is not shown', async ({ page }) => {
  await openSite(page, 'de');
  const deliver = await holdBack(page, 'ja');
  await startCity(page, 'Asia/Tokyo');
  await page.locator('#reset').dblclick();
  await expect(page.locator('#setup')).toBeVisible();

  await deliver();
  await expect(secondGreeting(page)).toHaveText('');
});

test('of two quick choices the last one wins', async ({ page }) => {
  await openSite(page, 'de');
  const deliver = await holdBack(page, 'fr');
  await page.locator('#language').selectOption('fr');
  await page.locator('#language').selectOption('es');
  await expect(html(page)).toHaveAttribute('lang', 'es');

  await deliver();
  await expect(html(page)).toHaveAttribute('lang', 'es');
});

test.describe('a language that cannot be loaded', () => {
  test('falls back to English at the start', async ({ page }) => {
    await makeUnavailable(page, 'fr');
    await page.goto('./?lang=fr');
    await expect(page.locator('#language')).toHaveValue('en');
    await expect(page.locator('#setup h1')).toHaveText(translations.en.setupTitle);
  });

  test('does not stop the countdown, even if English is missing too', async ({ page }) => {
    await makeUnavailable(page, '*');
    await page.goto('./?lang=fr');
    const button = page.locator('#presets button[data-minutes="5"]');
    await expect(button).toHaveText('5 min');
    await expect(page.locator('#setup h1')).toHaveText(translations.en.setupTitle);
    await button.click();
    await expect(page.locator('#clock')).toBeVisible();
    await page.locator('#reset').dblclick();
    await expect(page.locator('#setup')).toBeVisible();
  });

  test('never shows the internal names of texts, even if English is missing too', async ({ page }) => {
    const { en } = translations;
    await makeUnavailable(page, '*');
    await page.goto('./?lang=fr');
    await page.locator('#presets button[data-minutes="5"]').click();
    await expect(page.locator('#countdown-title')).toHaveText(en.almostNewYear);
    await expect(page.locator('#time-left')).toHaveText(/^\d+ min \d+ s left$/);
    await expect(page.locator('#fireworks-at')).toHaveText(/^Fireworks at \d/);
    await page.locator('#sound').click();
    await expect(page.locator('#sound')).toHaveText(en.soundOff);
    await page.locator('#reset').click();
    await expect(page.locator('#reset')).toHaveText(en.resetConfirm);
  });

  test('is loaded after a while, even if the browser never noticed a problem', async ({ page }) => {
    await page.clock.install({ time: NOW });
    await makeUnavailable(page, 'fr');
    await page.goto('./?lang=fr');
    await expect(page.locator('#language')).toHaveValue('en');
    await expect(page.locator('#setup')).toBeVisible();

    await page.unroute(languageFile('fr'));
    await page.clock.runFor(config.languageRetryMs);
    await expect(html(page)).toHaveAttribute('lang', 'fr');
  });

  for (const missing of ['fr', '*']) {
    test(`is loaded once the connection is back (${missing})`, async ({ page }) => {
      await makeUnavailable(page, missing);
      await page.goto('./?lang=fr');
      await page.locator('#presets button[data-minutes="5"]').click();
      await expect(page.locator('#clock')).toBeVisible();

      await page.unroute(languageFile(missing));
      await reconnect(page);
      await expect(html(page)).toHaveAttribute('lang', 'fr');
      await expect(page.locator('#language')).toHaveValue('fr');
      await expect(page.locator('#countdown-title')).toHaveText(translations.fr.almostNewYear);
      await expect(page.locator('#time-left')).toHaveText(/^Encore /);
    });
  }

  test('is loaded once the connection is back, even if choosing it again has failed', async ({ page }) => {
    await makeUnavailable(page, 'fr');
    await page.goto('./?lang=fr');
    await page.locator('#language').selectOption('fr');
    await expect(page.locator('#language')).toHaveValue('en');

    await page.unroute(languageFile('fr'));
    await reconnect(page);
    await expect(html(page)).toHaveAttribute('lang', 'fr');
  });

  test('is used once the connection is back, even if a city has loaded it since', async ({ page }) => {
    await makeUnavailable(page, 'fr');
    await page.goto('./?lang=fr');
    await expect(page.locator('#language')).toHaveValue('en');
    await page.unroute(languageFile('fr'));
    await startCity(page, 'Europe/Paris');
    await expect(secondGreeting(page)).toHaveText(translations.fr.happyNewYear);

    await reconnect(page);
    await expect(html(page)).toHaveAttribute('lang', 'fr');
    await expect(secondGreeting(page)).toHaveText('');
  });

  test('does not replace a later choice once the connection is back', async ({ page }) => {
    await makeUnavailable(page, 'fr');
    await page.goto('./?lang=fr');
    await page.locator('#language').selectOption('es');
    await expect(html(page)).toHaveAttribute('lang', 'es');

    await page.unroute(languageFile('fr'));
    await reconnect(page);
    await page.waitForTimeout(200); // No reaction is expected, which cannot be waited for.
    await expect(html(page)).toHaveAttribute('lang', 'es');
  });

  test('resets the picker', async ({ page }) => {
    await openSite(page, 'de');
    await makeUnavailable(page, 'fr');
    await page.locator('#language').selectOption('fr');
    await expect(page.locator('#language')).toHaveValue('de');
  });

  test('leaves out the greeting of a city', async ({ page }) => {
    await openSite(page, 'de');
    await makeUnavailable(page, 'ja');
    const failure = page.waitForEvent('requestfailed');
    await startCity(page, 'Asia/Tokyo');
    await failure;
    await expect(page.locator('#clock')).toBeVisible();
    await expect(html(page)).toHaveAttribute('lang', 'de');
    await expect(secondGreeting(page)).toHaveText('');
  });
});
