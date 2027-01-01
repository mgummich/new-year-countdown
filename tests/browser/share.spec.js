import { config } from '../../public/js/config.js';
import { createQrCode } from '../../public/js/sharing/qr-code.js';
import { translations } from '../translations.js';
import { expect, NOW, openSite, openSiteWithPausedClock, startCity, test } from './site.js';
import { offerOnlyCopying, offerShareSheet } from './stand-ins.js';

const shareButton = (page) => page.locator('#share');

/** Like a page without HTTPS. */
const withoutSharing = (page) =>
  page.addInitScript(() => {
    for (const name of ['share', 'clipboard']) Object.defineProperty(navigator, name, { value: undefined });
  });

test.beforeEach(({ page }) => page.clock.setFixedTime(NOW));

test('the share sheet gets a link to the city, without the language of the sender', async ({ page, baseURL }) => {
  const sheet = await offerShareSheet(page);
  await openSite(page, 'de');
  await startCity(page, 'America/New_York');
  await shareButton(page).click();
  await expect.poll(sheet.sharedUrl).toBe(`${baseURL}?at=2027-01-01T05:00Z&city=America/New_York`);
  await expect(shareButton(page)).toHaveText(translations.de.shareLink);
});

test('without a share sheet the link is copied, and the button says so for a while', async ({ page, baseURL }) => {
  const clipboard = await offerOnlyCopying(page);
  await openSite(page, 'de');
  await startCity(page, 'Asia/Tokyo');
  await shareButton(page).click();
  await expect(shareButton(page)).toHaveText(translations.de.linkCopied);
  expect(await clipboard.copiedText()).toBe(`${baseURL}?at=2026-12-31T15:00Z&city=Asia/Tokyo`);
  await expect(shareButton(page)).toHaveText(translations.de.shareLink);
});

test('closing the share sheet copies nothing', async ({ page }) => {
  const sheet = await offerShareSheet(page, { isClosed: true });
  await openSite(page, 'de');
  await startCity(page, 'Asia/Tokyo');
  await shareButton(page).click();
  await expect.poll(sheet.sharedUrl).toContain('Tokyo');
  expect(await page.evaluate(() => window.copiedText)).toBeUndefined();
});

test('a countdown at a chosen time can be shared too', async ({ page, baseURL }) => {
  const sheet = await offerShareSheet(page);
  await openSite(page, 'de');
  await page.locator('#presets button[data-minutes="5"]').click();
  await shareButton(page).click();
  await expect.poll(sheet.sharedUrl).toBe(`${baseURL}?at=2026-12-15T12:05Z`);
});

test('a QR code shows the same link, also where the browser can neither share nor copy', async ({ page, baseURL }) => {
  await withoutSharing(page);
  await openSite(page, 'de');
  await startCity(page, 'Asia/Tokyo');
  await page.locator('#show-qr-code').click();
  await expect(page.locator('#qr-dialog')).toBeVisible();
  const darkModules = createQrCode(`${baseURL}?at=2026-12-31T15:00Z&city=Asia/Tokyo`).flat().filter(Boolean).length;
  const drawing = await page.locator('#qr-modules').getAttribute('d');
  expect(drawing.match(/M/g)).toHaveLength(darkModules);

  await page.locator('#qr-dialog button').click();
  await expect(page.locator('#qr-dialog')).toBeHidden();
  await expect(page.locator('#clock')).toBeVisible();
});

test('the QR code makes way for the last seconds', async ({ page }) => {
  await openSiteWithPausedClock(page, 'de');
  await page.locator('#rehearsal').click();
  await page.locator('#show-qr-code').click();
  await expect(page.locator('#qr-dialog')).toBeVisible();
  await page.clock.runFor((config.rehearsalSeconds - config.finalSeconds + 1) * 1000);
  await expect(page.locator('#final-seconds')).toBeVisible();
  await expect(page.locator('#qr-dialog')).toBeHidden();
});

test('the button is missing where the browser can neither share nor copy', async ({ page }) => {
  await withoutSharing(page);
  await openSite(page, 'de');
  await startCity(page, 'Asia/Tokyo');
  await expect(page.locator('#clock')).toBeVisible();
  await expect(shareButton(page)).toBeHidden();
});
