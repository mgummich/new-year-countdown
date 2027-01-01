import { config } from '../../public/js/config.js';
import { translations } from '../translations.js';
import { expect, NOW, openSite, openSiteWithPausedClock, savedTarget, startCity, test } from './site.js';

const MINUTE_MS = 60_000;

test.describe('midnight comes at the chosen moment', () => {
  // Fixed results, not calculated with the code of the site. NOW is 13:00 in Berlin.
  test.use({ timezoneId: 'Europe/Berlin' });

  const starts = [
    {
      name: 'after 5 minutes',
      start: (page) => page.locator('#presets button[data-minutes="5"]').click(),
      expected: { midnight: '2026-12-15T12:05:00.000Z', timeZone: null, clock: '23:55:00' },
    },
    {
      name: 'after 60 minutes',
      start: (page) => page.locator('#presets button[data-minutes="60"]').click(),
      expected: { midnight: '2026-12-15T13:00:00.000Z', timeZone: null, clock: '23:00:00' },
    },
    {
      name: 'at 19:30',
      start: async (page) => {
        await page.locator('#start-time').fill('19:30');
        await page.locator('#setup-form button[type="submit"]').click();
      },
      expected: { midnight: '2026-12-15T18:30:00.000Z', timeZone: null, clock: '17:30:00' },
    },
    {
      name: 'at the real New Year in Tokyo',
      start: (page) => startCity(page, 'Asia/Tokyo'),
      expected: { midnight: '2026-12-31T15:00:00.000Z', timeZone: 'Asia/Tokyo', clock: '21:00:00' },
    },
  ];

  for (const { name, start, expected } of starts) {
    test(name, async ({ page }) => {
      await page.clock.setFixedTime(NOW);
      await openSite(page, 'en');
      await start(page);
      await expect(page.locator('#clock')).toHaveText(expected.clock);
      expect(await savedTarget(page)).toEqual({ midnight: expected.midnight, timeZone: expected.timeZone });
    });
  }
});

test('a reload continues the countdown with the same target and city', async ({ page }) => {
  await page.clock.setFixedTime(NOW);
  await openSite(page, 'en');
  await startCity(page, 'Asia/Tokyo');
  await expect(page.locator('#clock')).toHaveText('21:00:00');
  const targetBefore = await savedTarget(page);

  await page.clock.setFixedTime(NOW.getTime() + MINUTE_MS);
  await page.reload();
  await expect(page.locator('#clock')).toHaveText('21:01:00');
  await expect(page.locator('#countdown-title')).toContainText(translations.ja['Asia/Tokyo']);
  expect(await savedTarget(page)).toEqual(targetBefore);
});

test('the rehearsal runs from the clock to the fireworks', async ({ page }) => {
  await page.clock.install({ time: NOW });
  await openSite(page, 'en');
  await page.locator('#rehearsal').click();
  await expect(page.locator('#clock')).toBeVisible();

  await page.clock.runFor((config.rehearsalSeconds - config.finalSeconds + 1) * 1000);
  await expect(page.locator('#final-seconds')).toBeVisible();

  await page.clock.runFor(config.finalSeconds * 1000);
  await expect(page.locator('#celebration')).toBeVisible();
  await expect(page.locator('#year')).toHaveText('2027');
});

test('the tower clock runs towards twelve', async ({ page }) => {
  await openSiteWithPausedClock(page, 'en');
  await page.locator('#presets button[data-minutes="5"]').click();
  const minuteHand = page.locator('#minute-hand');

  await expect(minuteHand).toHaveAttribute('transform', /^rotate\(330 /);
  await page.clock.runFor(MINUTE_MS);
  await expect(minuteHand).toHaveAttribute('transform', /^rotate\(336 /);
});

test.describe('children do not cancel the countdown', () => {
  test('only a second tap resets', async ({ page }) => {
    await openSite(page, 'en');
    await page.locator('#presets button').first().click();
    const reset = page.locator('#reset');

    await reset.click();
    await expect(page.locator('#countdown')).toBeVisible();
    await reset.click();
    await expect(page.locator('#setup')).toBeVisible();
    expect(await savedTarget(page)).toBeNull();
  });

  test('a late second tap only asks again', async ({ page }) => {
    await openSiteWithPausedClock(page, 'en');
    await page.locator('#presets button[data-minutes="5"]').click();
    const reset = page.locator('#reset');

    await reset.click();
    await expect(reset).toHaveText(translations.en.resetConfirm);
    await page.clock.runFor(config.resetConfirmMs);
    await expect(reset).toHaveText(translations.en.reset);

    await reset.click();
    await expect(reset).toHaveText(translations.en.resetConfirm);
    await expect(page.locator('#countdown')).toBeVisible();
  });
});

test.describe('offline', () => {
  test.use({ serviceWorkers: 'allow' });
  test.skip(({ browserName }) => browserName !== 'chromium', 'Playwright supports service workers only in Chromium');

  test('the site works in a language never opened before', async ({ page, context }) => {
    await openSite(page, 'de');
    await page.evaluate(() => navigator.serviceWorker.ready.then(() => {}));

    await context.setOffline(true);
    await page.reload();
    await page.locator('#language').selectOption('ko');
    await expect(page.locator('html')).toHaveAttribute('lang', 'ko');
  });
});
