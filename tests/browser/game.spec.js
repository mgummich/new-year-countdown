import { ANIMAL_VOICES } from '../../public/js/device/animal-voices.js';
import { runners } from '../../public/js/game/runners.js';
import { expect, openSiteWithPausedClock, savedTarget, startCity, test } from './site.js';
import { installFakeAudio } from './stand-ins.js';

/** Long enough to run into the first obstacle and to see the panel. */
const UNTIL_PANEL_MS = 5000;
const IN_THE_WAY = ['#countdown-title', '.share', '#reset'];

test.describe('the game', () => {
  const runnerY = (page) =>
    page.evaluate(() => document.getElementById('game-runner').transform.baseVal.consolidate().matrix.f);
  const streetShift = (page) =>
    page.evaluate(() => document.getElementById('street').transform.baseVal.consolidate()?.matrix.e ?? 0);
  const copies = (page) => page.locator('#street > use');

  /** Browsers take the focus from a hidden button one frame later; until then it would get the key. */
  async function pressWithoutFocus(page, key) {
    await expect(page.locator('body')).toBeFocused();
    await page.keyboard.press(key);
  }

  async function startGame(page) {
    await pressWithoutFocus(page, 'Space');
    await expect(page.locator('#stop-game')).toBeVisible();
  }

  test.beforeEach(async ({ page }) => {
    await installFakeAudio(page);
    await openSiteWithPausedClock(page, 'en');
  });

  test('what is in the way disappears while playing and comes back afterwards', async ({ page }) => {
    await page.locator('#presets button[data-minutes="5"]').click();
    const target = await savedTarget(page);
    await startGame(page);
    for (const selector of IN_THE_WAY) await expect(page.locator(selector)).toBeHidden();
    await expect(page.locator('#clock')).toBeVisible();

    await page.locator('#stop-game').click();
    for (const selector of IN_THE_WAY) await expect(page.locator(selector)).toBeVisible();
    await expect(page.locator('#stop-game')).toBeHidden();
    await expect(page.locator('#game-scene')).toBeHidden();
    expect(await savedTarget(page)).toEqual(target);
  });

  for (const key of ['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight']) {
    test(`${key} starts the game, but only while the clock runs`, async ({ page }) => {
      await pressWithoutFocus(page, key);
      await expect(page.locator('#stop-game')).toBeHidden();
      await page.locator('#presets button[data-minutes="5"]').click();
      await pressWithoutFocus(page, key);
      await expect(page.locator('#stop-game')).toBeVisible();
    });
  }

  test('a tap on the ground starts the game, for phones without keys', async ({ page }) => {
    await page.locator('#presets button[data-minutes="5"]').click();
    const { width, height } = page.viewportSize();
    await page.mouse.click(width * 0.02, height - 4);
    await expect(page.locator('#stop-game')).toBeVisible();
  });

  test('shortcuts and buttons keep their keys', async ({ page }) => {
    await page.locator('#presets button[data-minutes="5"]').click();
    await page.keyboard.press('Control+ArrowUp');
    await page.locator('#sound').focus();
    await page.keyboard.press('Space');
    await expect(page.locator('#sound')).toHaveAttribute('aria-pressed', 'false');
    await page.locator('#show-qr-code').click();
    await page.keyboard.press('ArrowUp');
    await expect(page.locator('#qr-dialog')).toBeVisible();
    await expect(page.locator('#stop-game')).toBeHidden();
  });

  test('a tap and the keys jump, and the animal of the city is heard', async ({ page }) => {
    await startCity(page, 'Pacific/Auckland');
    await startGame(page);
    await page.clock.runFor(100);
    const ground = await runnerY(page);
    const { width, height } = page.viewportSize();
    const jumps = [
      () => page.mouse.click(width * 0.5, height * 0.6),
      () => page.keyboard.press('Space'),
      () => page.keyboard.press('ArrowUp'),
    ];
    for (const jump of jumps) {
      await jump();
      await page.clock.runFor(200);
      expect(await runnerY(page)).toBeLessThan(ground - 50);
      await page.locator('#stop-game').click();
      await startGame(page);
      await page.clock.runFor(100);
    }
    const heard = await page.evaluate(() => window.fakeAudio.tones.map(({ frequency }) => frequency));
    const kiwi = ANIMAL_VOICES.kiwi.calls.map(([from]) => from);
    expect(heard).toEqual([...kiwi, ...kiwi, ...kiwi]);
  });

  test('after a crash another animal can run, and the best score stays', async ({ page }) => {
    await startCity(page, 'Pacific/Auckland');
    await startGame(page);
    await page.clock.runFor(UNTIL_PANEL_MS);
    await expect(page.locator('#game-panel')).toBeVisible();
    const best = await page.locator('#game-best').textContent();
    expect(Number(best)).toBeGreaterThan(0);

    const picker = page.locator('#game-animal');
    await expect(picker).toHaveValue('NZ');
    await expect(picker.locator('option')).toHaveCount(Object.keys(runners).length);
    await picker.selectOption('FR');
    await expect(page.locator('#game-drawing path').first()).toBeVisible();

    await page.locator('#game-again').focus();
    await page.keyboard.press('Space');
    await expect(page.locator('#game-panel')).toBeHidden();
    await page.clock.runFor(100);
    await expect(page.locator('#game-score')).toHaveText('0');
    await expect(page.locator('#game-best')).toHaveText(best);

    // The choice also holds for the next game.
    await page.keyboard.press('Escape');
    await startGame(page);
    await expect(picker).toHaveValue('FR');
  });

  test('the final seconds end the game', async ({ page }) => {
    await page.locator('#rehearsal').click();
    await startGame(page);
    await page.clock.runFor(6000);
    await expect(page.locator('#final-seconds')).toBeVisible();
    await expect(page.locator('#stop-game')).toBeHidden();
    await expect(page.locator('#game-panel')).toBeHidden();
    await expect(page.locator('html')).not.toHaveAttribute('data-game');
  });

  test('without the code of the game, the countdown goes on', async ({ page }) => {
    await page.route('**/game/game.js', (route) => route.abort());
    await page.locator('#presets button[data-minutes="5"]').click();
    await pressWithoutFocus(page, 'Space');
    await page.clock.runFor(1000);
    await expect(page.locator('#share')).toBeVisible();
    await expect(page.locator('#stop-game')).toBeHidden();
    await expect(page.locator('#countdown')).toBeVisible();
  });

  test('with reduced motion, the town stands still', async ({ page }) => {
    await page.locator('#presets button[data-minutes="5"]').click();
    await startGame(page);
    await page.clock.runFor(500);
    await expect(page.locator('#game-score')).not.toHaveText('0');
    expect(await streetShift(page)).toBe(0);
    await expect(copies(page)).toHaveCount(0);
  });

  test.describe('with motion', () => {
    test.use({ reducedMotion: 'no-preference' });

    test('the town passes by, and is back in place afterwards', async ({ page }) => {
      await page.locator('#presets button[data-minutes="5"]').click();
      const ground = await page.locator('#ground').getAttribute('d');
      await startGame(page);
      await page.clock.runFor(500);
      expect(await streetShift(page)).toBeLessThan(-100);
      expect(await copies(page).count()).toBeGreaterThan(0);
      await page.locator('#stop-game').click();
      expect(await streetShift(page)).toBe(0);
      await expect(copies(page)).toHaveCount(0);
      expect(await page.locator('#ground').getAttribute('d')).toBe(ground);
    });
  });
});
