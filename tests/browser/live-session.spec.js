import { config } from '../../public/js/config.js';
import { translations } from '../translations.js';
import { expect, openSite, savedTarget, startCity, test } from './site.js';
import { installFakeAudio, offerShareSheet } from './stand-ins.js';

/** Like compose.yaml: the page learns that the session server is there. playwright.config.js starts a real one. */
const offerLiveSessions = (context) =>
  context.route('**/js/deployment.js', (route) =>
    route.fulfill({ contentType: 'text/javascript', body: 'export const deployment = { liveSessions: true };' }),
  );

const clock = (page) => page.locator('#clock');
const start = (page, minutes) => page.locator(`#presets button[data-minutes="${minutes}"]`).click();
const sameCountdown = async (guest, host) =>
  expect.poll(async () => JSON.stringify(await savedTarget(guest))).toBe(JSON.stringify(await savedTarget(host)));

/** Shares a countdown of 30 minutes and opens the link on a second device. */
async function shareWithGuest({ page: host, browser, baseURL }) {
  await offerLiveSessions(host.context());
  const sheet = await offerShareSheet(host);
  await openSite(host, 'de');
  await start(host, 30);
  const published = host.waitForResponse('**/api/sessions/*');
  await host.locator('#share').click();
  expect((await published).status()).toBe(204);
  const link = await sheet.sharedUrl();

  const device = await browser.newContext({ baseURL, serviceWorkers: 'block' });
  await offerLiveSessions(device);
  const guest = await device.newPage();
  await guest.goto(link);
  await expect(clock(guest)).toBeVisible();
  await sameCountdown(guest, host);
  return { host, guest, link, device };
}

test('guests see every change of the host', async ({ page, browser, baseURL }) => {
  const { host, guest, device } = await shareWithGuest({ page, browser, baseURL });

  await host.locator('#reset').dblclick();
  await expect(guest.locator('#setup')).toBeVisible();

  await startCity(host, 'Asia/Tokyo');
  await expect(guest.locator('#countdown-title')).toHaveText(/Tokyo/);
  await sameCountdown(guest, host);

  // Both reload, and the connection is there again.
  await guest.reload();
  await host.reload();
  await expect(clock(host)).toBeVisible();
  await host.locator('#reset').dblclick();
  await expect(guest.locator('#setup')).toBeVisible();
  await device.close();
});

test('guests cannot change the countdown of the host, only leave', async ({ page, browser, baseURL }) => {
  const { host, guest, device } = await shareWithGuest({ page, browser, baseURL });
  const before = await savedTarget(host);

  await guest.locator('#reset').dblclick();
  await start(guest, 5);
  await expect(guest).not.toHaveURL(/session/);
  expect(await savedTarget(host)).toEqual(before);

  // Nor does the host reach somebody who has left.
  const own = await savedTarget(guest);
  const published = host.waitForResponse('**/api/sessions/*');
  await host.locator('#reset').dblclick();
  await published;
  await guest.waitForTimeout(200); // No reaction is expected, which cannot be waited for.
  expect(await savedTarget(guest)).toEqual(own);
  await device.close();
});

test('a first tap on reset does not count for the next countdown of the host', async ({ page, browser, baseURL }) => {
  const { host, guest, device } = await shareWithGuest({ page, browser, baseURL });
  const reset = guest.locator('#reset');
  await reset.click();
  await host.locator('#reset').dblclick();
  await start(host, 5);
  await sameCountdown(guest, host);

  await reset.click();
  await expect(reset).toHaveText(translations.en.resetConfirm);
  await expect(clock(guest)).toBeVisible();
  await device.close();
});

test('the bells of a guest stop when the host starts the next countdown', async ({ page, browser, baseURL }) => {
  const { host, guest, device } = await shareWithGuest({ page, browser, baseURL });
  const { midnight } = await savedTarget(guest);
  await installFakeAudio(guest);
  await guest.clock.setFixedTime(new Date());
  await guest.reload();
  await expect(clock(guest)).toBeVisible();
  await guest.mouse.click(10, 300); // Unlocks the sound.
  await guest.clock.setFixedTime(Date.parse(midnight) + 1000);
  await expect(guest.locator('#celebration')).toBeVisible();
  // The first tone is the note of the tap, which fades by itself.
  const silencedBells = () => guest.evaluate(() => window.fakeAudio.tones.slice(1).map(({ silenced }) => silenced));
  expect(await silencedBells()).toContain(false);

  await host.locator('#reset').dblclick();
  await start(host, 60);
  await expect(clock(guest)).toBeVisible();
  expect(await silencedBells()).not.toContain(false);
  await device.close();
});

test('a link with the same countdown but another session does not take over the host unasked', async ({
  page,
  browser,
  baseURL,
}) => {
  const { host, guest, link, device } = await shareWithGuest({ page, browser, baseURL });
  const foreign = new URL(link);
  foreign.searchParams.set('session', 'a'.repeat(43));
  let questions = 0;
  host.on('dialog', (dialog) => {
    questions += 1;
    return dialog.dismiss();
  });
  await host.goto(foreign.href);
  await expect(clock(host)).toBeVisible();
  expect(questions).toBe(1);
  await expect(host).not.toHaveURL(/session/);

  // Still the host.
  await host.locator('#reset').dblclick();
  await expect(guest.locator('#setup')).toBeVisible();
  await device.close();
});

test('the key of the host is not in the link', async ({ page, browser, baseURL }) => {
  const { host, link, device } = await shareWithGuest({ page, browser, baseURL });
  const key = await host.evaluate(() => localStorage.getItem('silvester-countdown:session'));
  expect(key).toHaveLength(43);
  expect(link).not.toContain(key);
  await device.close();
});

test('without the session server, the link still leads to the countdown', async ({ page, browser, baseURL }) => {
  const { host, link, device } = await shareWithGuest({ page, browser, baseURL });
  const late = await browser.newContext({ baseURL, serviceWorkers: 'block' });
  await offerLiveSessions(late);
  await late.route('**/api/**', (route) => route.abort());
  const guest = await late.newPage();
  await guest.goto(link);
  await expect(clock(guest)).toBeVisible();
  await sameCountdown(guest, host);
  await late.close();
  await device.close();
});

test('a malformed session saved by an earlier version is dropped', async ({ page }) => {
  await offerLiveSessions(page.context());
  await openSite(page, 'de');
  const saved = JSON.stringify({ targetMs: Date.now() + 30 * 60_000, timeZone: null, sessionId: 'nonsense' });
  await page.evaluate(([key, value]) => localStorage.setItem(key, value), [config.storageKey, saved]);
  const requests = [];
  page.on('request', (request) => requests.push(request.url()));
  await page.reload();
  await expect(clock(page)).toBeVisible();
  await expect(page).not.toHaveURL(/session/);
  expect(requests.filter((url) => url.includes('/api/'))).toEqual([]);
});

test('a copy without a session server never asks for one', async ({ page }) => {
  const requests = [];
  page.on('request', (request) => requests.push(request.url()));
  await offerShareSheet(page);
  await openSite(page, 'de');
  await start(page, 30);
  await page.locator('#share').click();
  await page.goto(`./?session=${'a'.repeat(43)}`);
  await expect(clock(page)).toBeVisible();
  expect(requests.filter((url) => url.includes('/api/'))).toEqual([]);
});
