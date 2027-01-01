import { config } from '../../public/js/config.js';
import { ANIMAL_VOICES } from '../../public/js/device/animal-voices.js';
import { runners } from '../../public/js/game/runners.js';
import { translations } from '../translations.js';
import { expect, openSiteWithPausedClock, pressKey, savedTarget, startCity, startGame, test } from './site.js';
import { installFakeAudio } from './stand-ins.js';

/** Long enough to run into the first obstacle and to see the panel. */
const UNTIL_PANEL_MS = 5000;
const IN_THE_WAY = ['#countdown-title', '.share', '#reset'];

test.describe('the game', () => {
  const { presses, hintFromPress, maxPauseMs } = config.gameStart;
  const hint = (page) => page.locator('#game-hint');
  const hintFor = (missing) => translations.en.gameHint.replace('{count}', missing);
  const runnerY = (page) =>
    page.evaluate(() => document.getElementById('game-runner').transform.baseVal.consolidate().matrix.f);
  const streetShift = (page) =>
    page.evaluate(() => document.getElementById('street').transform.baseVal.consolidate()?.matrix.e ?? 0);
  const copies = (page) => page.locator('#street > use');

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

  for (const key of ['Space', 'Enter', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight']) {
    test(`${key} starts the game when pressed often enough, but only while the clock runs`, async ({ page }) => {
      await pressKey(page, key, presses);
      await page.locator('#presets button[data-minutes="5"]').click();
      await pressKey(page, key, hintFromPress - 1);
      await expect(hint(page)).toBeHidden();
      await pressKey(page, key, 1);
      await expect(hint(page)).toHaveText(hintFor(presses - hintFromPress));
      await pressKey(page, key, presses - hintFromPress - 1);
      await expect(hint(page)).toHaveText(hintFor(1));
      await expect(page.locator('#stop-game')).toBeHidden();
      await pressKey(page, key, 1);
      await expect(page.locator('#stop-game')).toBeVisible();
      await expect(hint(page)).toBeHidden();
    });
  }

  test('quick taps start the game, with a hint on the way', async ({ page }) => {
    await page.locator('#presets button[data-minutes="5"]').click();
    const { width, height } = page.viewportSize();
    const tap = () => page.mouse.click(width * 0.1, height * 0.6);
    for (let count = 0; count < hintFromPress; count++) await tap();
    await expect(hint(page)).toHaveText(hintFor(presses - hintFromPress));
    for (let count = hintFromPress; count < presses; count++) await tap();
    await expect(page.locator('#stop-game')).toBeVisible();
  });

  test('the game loads with the hint, and not before', async ({ page }) => {
    const requests = [];
    page.on('request', (request) => requests.push(new URL(request.url()).pathname));
    await page.locator('#presets button[data-minutes="5"]').click();
    await pressKey(page, 'Space', hintFromPress - 1);
    expect(requests).not.toContain('/js/game/game.js');
    await pressKey(page, 'Space', 1);
    await expect.poll(() => requests).toContain('/js/game/game.js');
    await expect(page.locator('#stop-game')).toBeHidden();
  });

  test('a failed head start does not keep the game from starting', async ({ page }) => {
    await page.route('**/game/game.js', (route) => route.abort());
    await page.locator('#presets button[data-minutes="5"]').click();
    const hasFailed = page.waitForEvent('requestfailed');
    await pressKey(page, 'Space', hintFromPress);
    await hasFailed;
    await page.unroute('**/game/game.js');
    await pressKey(page, 'Space', presses - hintFromPress);
    await expect(page.locator('#stop-game')).toBeVisible();
  });

  test('after a pause the hint disappears and counting starts again', async ({ page }) => {
    await page.locator('#presets button[data-minutes="5"]').click();
    await pressKey(page, 'Space', presses - 1);
    await expect(hint(page)).toBeVisible();
    await page.clock.runFor(maxPauseMs + 100);
    await expect(hint(page)).toBeHidden();
    await pressKey(page, 'Space', 1);
    await expect(hint(page)).toBeHidden();
    await expect(page.locator('#stop-game')).toBeHidden();
  });

  test('shortcuts and buttons keep their keys', async ({ page }) => {
    await page.locator('#presets button[data-minutes="5"]').click();
    await pressKey(page, 'Control+ArrowUp', presses);
    await page.locator('#sound').focus();
    await page.keyboard.press('Space');
    await expect(page.locator('#sound')).toHaveAttribute('aria-pressed', 'false');
    await page.locator('#show-qr-code').click();
    for (let count = 0; count < presses; count++) await page.keyboard.press('ArrowUp');
    await expect(page.locator('#qr-dialog')).toBeVisible();
    await expect(page.locator('#stop-game')).toBeHidden();
  });

  for (const button of ['#reset', '#sound', '#fullscreen', '#share']) {
    test(`after a click on ${button}, the space bar starts the game instead of clicking again`, async ({ page }) => {
      await page.locator('#presets button[data-minutes="5"]').click();
      await expect(page.locator('body')).toBeFocused();
      await page.locator(button).evaluate((element) => {
        window.clickCount = 0;
        element.addEventListener('click', () => window.clickCount++);
      });
      await page.locator(button).click();
      for (let count = 0; count < presses; count++) await page.keyboard.press('Space');
      await expect(page.locator('#stop-game')).toBeVisible();
      expect(await page.evaluate(() => window.clickCount)).toBe(1);
    });
  }

  test('after a look at the QR code, the space bar starts the game', async ({ page }) => {
    await page.locator('#presets button[data-minutes="5"]').click();
    await expect(page.locator('body')).toBeFocused();
    await page.locator('#show-qr-code').click();
    await page.locator('#qr-dialog button').click();
    await expect(page.locator('#qr-dialog')).toBeHidden();
    await startGame(page);
  });

  test('with the keyboard, the focus returns to the button of the QR code', async ({ page }) => {
    await page.locator('#presets button[data-minutes="5"]').click();
    await page.locator('#show-qr-code').focus();
    await page.keyboard.press('Enter');
    await expect(page.locator('#qr-dialog')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.locator('#qr-dialog')).toBeHidden();
    await expect(page.locator('#show-qr-code')).toBeFocused();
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

  test('the easy level is slower and has a best score of its own', async ({ page }) => {
    await page.locator('#presets button[data-minutes="5"]').click();
    await startGame(page);
    await page.clock.runFor(UNTIL_PANEL_MS);
    const level = page.locator('#game-level');
    const best = page.locator('#game-best');
    await expect(level).toHaveValue('normal');
    expect(await level.locator('option').evaluateAll((options) => options.map(({ value }) => value))).toEqual(
      Object.keys(config.gameLevels),
    );
    const normalBest = await best.textContent();

    await level.selectOption('easy');
    await expect(best).toHaveText('0');
    await page.locator('#game-again').click();
    await page.clock.runFor(1000);
    const easyScore = Number(await page.locator('#game-score').textContent());
    expect(easyScore).toBeGreaterThan(0);
    expect(easyScore).toBeLessThan(config.gameLevels.normal.startSpeed / 50);

    await page.clock.runFor(UNTIL_PANEL_MS);
    await expect(best).not.toHaveText('0');
    await level.selectOption('normal');
    await expect(best).toHaveText(normalBest);
  });

  test('stopping in the middle of a run keeps its score', async ({ page }) => {
    await page.locator('#presets button[data-minutes="5"]').click();
    await startGame(page);
    await page.clock.runFor(1000);
    const score = await page.locator('#game-score').textContent();
    expect(Number(score)).toBeGreaterThan(0);
    await page.locator('#stop-game').click();
    await startGame(page);
    await expect(page.locator('#game-best')).toHaveText(score);
  });

  test('stopping after a crash does not count the score for another level', async ({ page }) => {
    await page.locator('#presets button[data-minutes="5"]').click();
    await startGame(page);
    await page.clock.runFor(UNTIL_PANEL_MS);
    await page.locator('#game-level').selectOption('easy');
    await page.locator('#stop-game').click();
    await startGame(page);
    await expect(page.locator('#game-best')).toHaveText('0');
  });

  test('Escape on a picker leaves the game open', async ({ page }) => {
    await page.locator('#presets button[data-minutes="5"]').click();
    await startGame(page);
    await page.clock.runFor(UNTIL_PANEL_MS);
    for (const picker of ['#game-animal', '#game-level']) {
      await page.locator(picker).focus();
      await page.keyboard.press('Escape');
      await expect(page.locator('#game-panel')).toBeVisible();
    }
    await page.locator('#game-again').focus();
    await page.keyboard.press('Escape');
    await expect(page.locator('#game-panel')).toBeHidden();
  });

  test('the chosen animal and level survive a reload', async ({ page }) => {
    await startCity(page, 'Pacific/Auckland');
    await startGame(page);
    await page.clock.runFor(UNTIL_PANEL_MS);
    await page.locator('#game-animal').selectOption('FR');
    await page.locator('#game-level').selectOption('easy');

    await page.reload();
    await startGame(page);
    await expect(page.locator('#game-animal')).toHaveValue('FR');
    await expect(page.locator('#game-level')).toHaveValue('easy');
  });

  test('unknown saved choices are ignored', async ({ page }) => {
    await page.evaluate(
      (keys) => {
        for (const key of keys) localStorage.setItem(key, 'toString');
      },
      [config.gameAnimalStorageKey, config.gameLevelStorageKey],
    );
    await startCity(page, 'Pacific/Auckland');
    await startGame(page);
    await expect(page.locator('#game-animal')).toHaveValue('NZ');
    await expect(page.locator('#game-level')).toHaveValue('normal');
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
    await pressKey(page, 'Space', presses);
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
