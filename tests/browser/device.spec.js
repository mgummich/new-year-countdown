import { config } from '../../public/js/config.js';
import { expect, openSite, openSiteWithPausedClock, test } from './site.js';
import { installFakeAudio, installFakeScreen } from './stand-ins.js';

const resetCountdown = (page) => page.locator('#reset').dblclick();

test.describe('sound', () => {
  const LOWEST_BELL_TONE_HZ = 196;
  const REHEARSAL_MS = config.rehearsalSeconds * 1000;
  /** Seconds are rounded up, so bells still ring until just before the next full second. */
  const TOO_LATE_MS = (config.bellsMaxDelaySeconds + 1) * 1000;

  /** Each stroke sounds several tones at once; the lowest one stands for the stroke. */
  const bellStrokes = (page) =>
    page.evaluate((hz) => window.fakeAudio.tones.filter(({ frequency }) => frequency === hz), LOWEST_BELL_TONE_HZ);
  const volume = (page) => page.evaluate(() => window.fakeAudio.output.gain.value);

  test.beforeEach(async ({ page }) => {
    await installFakeAudio(page);
    await openSiteWithPausedClock(page, 'en');
    await page.locator('#rehearsal').click();
  });

  test('twelve bells ring one after another at midnight, until a reset', async ({ page }) => {
    await page.clock.runFor(REHEARSAL_MS - 1000);
    expect(await bellStrokes(page)).toEqual([]);

    await page.clock.runFor(1000);
    await expect(page.locator('#celebration')).toBeVisible();
    const strokes = await bellStrokes(page);
    expect(new Set(strokes.map(({ startAt }) => startAt)).size).toBe(12);
    expect(strokes.some(({ silenced }) => silenced)).toBe(false);

    await resetCountdown(page);
    expect((await bellStrokes(page)).every(({ silenced }) => silenced)).toBe(true);
  });

  test.describe('with motion', () => {
    test.use({ reducedMotion: 'no-preference' }); // Otherwise no rocket flies.

    test('fireworks are heard after midnight, not before', async ({ page }) => {
      const fireworksHeard = () => page.evaluate(() => window.fakeAudio.fireworks);
      await page.clock.runFor(REHEARSAL_MS - 1000);
      expect(await fireworksHeard()).toBe(0);
      await page.clock.runFor(6000);
      expect(await fireworksHeard()).toBeGreaterThan(0);

      const sides = await page.evaluate(() => window.fakeAudio.sides);
      expect(new Set(sides).size).toBeGreaterThan(1);
      for (const side of sides) expect(Math.abs(side)).toBeLessThanOrEqual(1);
    });
  });

  test('the sound button mutes everything and turns it on again', async ({ page }) => {
    expect(await volume(page)).toBe(config.volume);
    await page.locator('#sound').click();
    expect(await volume(page)).toBe(0);
    await page.clock.runFor(REHEARSAL_MS);
    await expect(page.locator('#celebration')).toBeVisible();
    expect(await volume(page)).toBe(0);
    await page.locator('#sound').click();
    expect(await volume(page)).toBe(config.volume);
  });

  for (const { delayMs, strokes } of [
    { delayMs: TOO_LATE_MS - 1, strokes: 12 },
    { delayMs: TOO_LATE_MS, strokes: 0 },
  ]) {
    test(`a device that wakes ${delayMs} ms after midnight rings ${strokes} bells`, async ({ page }) => {
      await page.clock.fastForward(REHEARSAL_MS + delayMs);
      await expect(page.locator('#celebration')).toBeVisible();
      expect(await bellStrokes(page)).toHaveLength(strokes);
    });
  }
});

test.describe('screen lock', () => {
  const locksHeld = (page) => page.evaluate(() => window.fakeScreen.locksHeld());
  const setHidden = (page, isHidden) => page.evaluate((value) => window.fakeScreen.setHidden(value), isHidden);

  test('the screen stays on during a countdown, also after switching apps', async ({ page }) => {
    await installFakeScreen(page);
    await openSite(page, 'en');
    expect(await locksHeld(page)).toBe(0);

    await page.locator('#presets button').first().click();
    await expect.poll(() => locksHeld(page)).toBe(1);

    await setHidden(page, true);
    expect(await locksHeld(page)).toBe(0);
    await setHidden(page, false);
    await expect.poll(() => locksHeld(page)).toBe(1);

    await resetCountdown(page);
    await expect.poll(() => locksHeld(page)).toBe(0);
  });

  test('the countdown runs even if the device refuses', async ({ page }) => {
    await installFakeScreen(page, { refuses: true });
    await openSite(page, 'en');
    await page.locator('#presets button').first().click();
    await expect(page.locator('#clock')).toBeVisible();
  });
});
