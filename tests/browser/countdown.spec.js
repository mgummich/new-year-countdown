import { config } from '../../public/js/config.js';
import { expect, NOW, openSite, test } from './site.js';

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

test('only a second tap resets, so that children do not cancel the countdown', async ({ page }) => {
  await openSite(page, 'en');
  await page.locator('#presets button').first().click();
  const reset = page.locator('#reset');

  await reset.click();
  await expect(page.locator('#countdown')).toBeVisible();
  await reset.click();
  await expect(page.locator('#setup')).toBeVisible();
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
