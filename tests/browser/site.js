import { test as base, expect } from '@playwright/test';
import { config } from '../../public/js/config.js';
import { withParameters } from '../../public/js/sharing/countdown-link.js';
import { translations } from '../translations.js';

export { expect };

/** Far from any New Year: on the real date, a city could start celebrating during a test. */
export const NOW = new Date('2026-12-15T12:00:00Z');

/** Every test also fails on script errors and on requests to other servers. */
export const test = base.extend({
  page: async ({ page, baseURL }, use) => {
    const problems = [];
    page.on('pageerror', (error) => problems.push(String(error)));
    page.on('request', (request) => {
      const url = request.url();
      if (!url.startsWith(baseURL) && !url.startsWith('data:')) problems.push(`request to ${url}`);
    });
    await use(page);
    expect(problems).toEqual([]);
  },
});

/** Opens the start page and waits until it is ready in `language`. */
export async function openSite(page, language) {
  await page.goto(`./?lang=${language}`);
  await expect(page.locator('#language')).toHaveValue(language);
}

/** From here on, time passes only through `page.clock`. */
export async function openSiteWithPausedClock(page, language) {
  await page.clock.install({ time: NOW });
  await openSite(page, language);
  await page.clock.pauseAt(NOW.getTime() + 60 * 60_000); // Ahead, because the clock ran while the page loaded.
}

/** Presses a key several times, while no control has the focus. */
export async function pressKey(page, key, times) {
  // Browsers take the focus from a hidden button one frame later; until then it would get the key.
  await expect(page.locator('body')).toBeFocused();
  for (let count = 0; count < times; count++) await page.keyboard.press(key);
}

export async function startGame(page) {
  await pressKey(page, 'Space', config.gameStart.presses);
  await expect(page.locator('#stop-game')).toBeVisible();
}

/** What a reload would resume, or null. */
export async function savedTarget(page) {
  const saved = await page.evaluate((key) => localStorage.getItem(key), config.storageKey);
  if (saved === null) return null;
  const { targetMs, timeZone } = JSON.parse(saved);
  return { midnight: new Date(targetMs).toISOString(), timeZone };
}

export async function startCity(page, timeZone) {
  await page.locator('#city').selectOption(timeZone);
  await page.locator('#start-city').click();
}

/** Resumes a countdown that reached midnight a second ago. Needs the clock fixed at NOW. */
export async function celebrate(page) {
  const saved = JSON.stringify({ targetMs: NOW.getTime() - 1000, timeZone: null });
  await page.evaluate(([key, value]) => localStorage.setItem(key, value), [config.storageKey, saved]);
  await page.goto(withParameters(page.url(), { at: null })); // The address would name the earlier countdown.
  await expect(page.locator('#celebration')).toBeVisible();
}

/** Texts on the page that differ from the translation, including hidden ones. */
export function wrongTexts(page, language) {
  return page.evaluate((messages) => {
    const expected = ({ dataset }) => messages[dataset.i18n].replace(/\{(\w+)\}/g, (_, name) => dataset[name]);
    return [...document.querySelectorAll('[data-i18n]')]
      .filter((element) => element.id !== 'countdown-title') // The view fills in its city; tested separately.
      .filter((element) => element.textContent !== expected(element))
      .map((element) => `${element.dataset.i18n}: ${element.textContent}`);
  }, translations[language]);
}
