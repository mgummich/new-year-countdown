import { config } from '../../public/js/config.js';
import { ANIMAL_VOICES } from '../../public/js/device/animal-voices.js';
import { translations } from '../translations.js';
import { expect, openSite, openSiteWithPausedClock, savedTarget, startCity, test } from './site.js';
import { installFakeAudio } from './stand-ins.js';

const LOWEST_BELL_TONE_HZ = 196;

test.describe('playing while waiting', () => {
  const frequencies = (page) => page.evaluate(() => window.fakeAudio.tones.map(({ frequency }) => frequency));
  /** The tones that an action adds. */
  async function heard(page, action) {
    const before = (await frequencies(page)).length;
    await action();
    return (await frequencies(page)).slice(before);
  }

  test.beforeEach(async ({ page }) => {
    await installFakeAudio(page);
    await openSiteWithPausedClock(page, 'en');
  });

  test('the sky sounds higher further up, and the countdown goes on', async ({ page }) => {
    await page.locator('#presets button[data-minutes="5"]').click();
    const target = await savedTarget(page);
    const { width, height } = page.viewportSize();
    const [low] = await heard(page, () => page.mouse.click(width * 0.1, height * 0.9));
    const [high] = await heard(page, () => page.mouse.click(width * 0.1, height * 0.4));
    expect(high).toBeGreaterThan(low);
    await expect(page.locator('#countdown')).toBeVisible();
    expect(await savedTarget(page)).toEqual(target);
  });

  test('the sky sounds from the side that was tapped', async ({ page }) => {
    await page.locator('#presets button[data-minutes="5"]').click();
    const { width, height } = page.viewportSize();
    await page.mouse.click(width * 0.1, height * 0.7); // On low screens, the right side is free only between the buttons.
    await page.mouse.click(width * 0.9, height * 0.7);
    const [left, right] = await page.evaluate(() => window.fakeAudio.sides);
    expect(left).toBeLessThan(0);
    expect(right).toBeCloseTo(-left);
  });

  test('the tower clock strikes once', async ({ page }) => {
    await page.locator('#presets button[data-minutes="5"]').click();
    const { x, y, width, height } = await page.locator('#tower-clock').boundingBox();
    const tones = await heard(page, () => page.mouse.click(x + width / 2, y + height / 2));
    expect(tones.filter((hz) => hz === LOWEST_BELL_TONE_HZ)).toHaveLength(1);
  });

  test('the moon giggles', async ({ page }) => {
    await page.locator('#presets button[data-minutes="5"]').click();
    const moon = page.locator('.moon');
    test.skip(!(await moon.isVisible()), 'Very small screens have no room for the moon');
    const tones = await heard(page, () => moon.click());
    expect(tones.length).toBeGreaterThan(1);
    expect(tones).not.toContain(LOWEST_BELL_TONE_HZ);
  });

  test('animals have their own voices', async ({ page }) => {
    await page.locator('#design').selectOption('doodle');
    await startCity(page, 'Pacific/Auckland');
    const voiceOf = (name) => heard(page, () => page.locator(`[data-toy="${name}"]`).dispatchEvent('pointerup'));
    const kiwi = await voiceOf('kiwi');
    const sheep = await voiceOf('sheep');
    expect(kiwi).toEqual(ANIMAL_VOICES.kiwi.calls.map(([from]) => from));
    expect(sheep).toEqual(ANIMAL_VOICES.sheep.calls.map(([from]) => from));
  });

  test('animals are heard from the side where they stand', async ({ page }) => {
    await page.locator('#design').selectOption('doodle');
    await startCity(page, 'Pacific/Auckland');
    for (const name of ['kiwi', 'sheep']) {
      const animal = page.locator(`[data-toy="${name}"]`);
      const { x, width } = await animal.boundingBox();
      await animal.dispatchEvent('pointerup', { clientX: x + width / 2 });
    }
    const [kiwiSide, sheepSide] = await page.evaluate(() => window.fakeAudio.sides);
    expect(kiwiSide).toBeLessThan(0);
    expect(sheepSide).toBeGreaterThan(0);
  });

  test('taps are silent in the final seconds', async ({ page }) => {
    await page.locator('#rehearsal').click();
    await page.clock.runFor((config.rehearsalSeconds - config.finalSeconds + 1) * 1000);
    await expect(page.locator('#final-seconds')).toBeVisible();
    const { width, height } = page.viewportSize();
    expect(await heard(page, () => page.mouse.click(width * 0.1, height * 0.5))).toEqual([]);
  });

  test.describe('with motion', () => {
    test.use({ reducedMotion: 'no-preference' });

    test('the snowman of the doodle hops and sounds', async ({ page }) => {
      await page.locator('#design').selectOption('doodle');
      const snowman = page.locator('[data-toy]');
      await expect(snowman).toHaveCount(1);
      await page.locator('#presets button[data-minutes="5"]').click();
      const tones = await heard(page, () => snowman.click());
      expect(tones.length).toBeGreaterThan(1); // The sky plays a single note.
      expect(await snowman.evaluate((element) => element.getAnimations().length)).toBe(1);
    });

    test('the clock and the moon move', async ({ page }) => {
      await page.locator('#presets button[data-minutes="5"]').click();
      const isMoving = (id) => page.evaluate((name) => document.getElementById(name).getAnimations().length > 0, id);
      const { x, y, width, height } = await page.locator('#tower-clock').boundingBox();
      await page.mouse.click(x + width / 2, y + height / 2);
      expect(await isMoving('tower-clock')).toBe(true);
      const moon = page.locator('.moon');
      if (!(await moon.isVisible())) return;
      await moon.click();
      expect(await isMoving('moon-wink')).toBe(true);
    });
  });
});

test.describe('installing', () => {
  const offerInstall = (page) =>
    page.evaluate(() => {
      window.promptsShown = 0;
      const offer = new Event('beforeinstallprompt', { cancelable: true });
      offer.prompt = async () => {
        window.promptsShown += 1;
      };
      dispatchEvent(offer);
    });

  test('the button appears only while the browser offers to install', async ({ page }) => {
    await openSite(page, 'de');
    const install = page.locator('#install');
    await expect(install).toBeHidden();

    await offerInstall(page);
    await expect(install).toHaveText(translations.de.install);
    await install.click();
    await expect(install).toBeHidden();
    expect(await page.evaluate(() => window.promptsShown)).toBe(1);

    await offerInstall(page);
    await expect(install).toBeVisible();
    await page.evaluate(() => dispatchEvent(new Event('appinstalled')));
    await expect(install).toBeHidden();
  });
});
