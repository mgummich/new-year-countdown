import { config } from '../../public/js/config.js';
import { translations } from '../translations.js';
import { stageProblems } from './layout.js';
import { celebrate, expect, NOW, openSite, openSiteWithPausedClock, savedTarget, startCity, test } from './site.js';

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
  await expect(page.locator('#countdown-title')).toContainText(translations.en['Asia/Tokyo']);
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

test.describe('a visitor in Berlin celebrates New York', () => {
  test.use({ timezoneId: 'Europe/Berlin' });

  test('the year is the one that begins there, and the greeting comes in both languages', async ({ page }) => {
    await page.clock.install({ time: new Date('2027-01-01T04:00:00Z') }); // Already 2027 in Berlin.
    await openSite(page, 'de');
    await page.clock.pauseAt(new Date('2027-01-01T04:59:58Z')); // A slow start must not miss midnight.
    await startCity(page, 'America/New_York');
    await page.clock.runFor(3000);
    await expect(page.locator('#year')).toHaveText('2027');
    await expect(page.locator('#celebration h1')).toHaveText(translations.de.happyNewYear);
    await expect(page.locator('#second-greeting')).toHaveText(translations.en.happyNewYear);
    expect(await stageProblems(page, 'celebration')).toEqual([]);
  });
});

test('a pretend New Year on 1 January celebrates the next year', async ({ page }) => {
  await page.clock.install({ time: new Date('2027-01-01T18:00:00') });
  await openSite(page, 'en');
  await page.locator('#rehearsal').click();
  await page.clock.runFor((config.rehearsalSeconds + 1) * 1000);
  await expect(page.locator('#year')).toHaveText('2028');
});

test.describe('the start screen helps to choose a time', () => {
  test.use({ timezoneId: 'Europe/Berlin' });

  test('a start time is filled in, and the countdown says when the fireworks begin', async ({ page }) => {
    await page.clock.setFixedTime(NOW);
    await openSite(page, 'de');
    await expect(page.locator('#start-time')).toHaveValue('19:00');
    await page.locator('#start-at').click();
    await expect(page.locator('#fireworks-at')).toHaveText('Feuerwerk um 19:00');
  });

  test('a time of the visitor survives a reset', async ({ page }) => {
    await page.clock.setFixedTime(NOW);
    await openSite(page, 'de');
    await page.locator('#start-time').fill('20:15');
    await page.locator('#start-at').click();
    await page.locator('#reset').dblclick();
    await expect(page.locator('#start-time')).toHaveValue('20:15');
  });
});

test.describe('links to a city', () => {
  const clock = (page) => page.locator('#clock');
  const inNewYork = { midnight: '2027-01-01T05:00:00.000Z', timeZone: 'America/New_York' };

  test('the address of a running city countdown opens the same one', async ({ page }) => {
    await page.clock.setFixedTime(NOW);
    await openSite(page, 'de');
    await startCity(page, 'America/New_York');
    await expect(page).toHaveURL(/\?lang=de&at=2027-01-01T05:00Z&city=America\/New_York$/);
    await expect(page.locator('#fireworks-at')).toBeHidden();

    await page.evaluate(() => localStorage.clear()); // Like a visitor who only has the link.
    await page.reload();
    await expect(clock(page)).toBeVisible();
    expect(await savedTarget(page)).toEqual(inNewYork);
  });

  test('a link replaces a running countdown only after a question', async ({ page }) => {
    await page.clock.setFixedTime(NOW);
    await openSite(page, 'en');
    await page.locator('#presets button').first().click();
    const own = await savedTarget(page);
    const questions = [];
    page.on('dialog', (dialog) => {
      questions.push(dialog.message());
      return questions.length === 1 ? dialog.dismiss() : dialog.accept();
    });

    await page.goto('./?city=America/New_York');
    await expect(clock(page)).toBeVisible();
    expect(await savedTarget(page)).toEqual(own);
    await expect(page).not.toHaveURL(/city/);

    await page.goto('./?city=America/New_York');
    await expect(page.locator('#countdown-title')).toContainText('New York');
    await page.reload();
    await expect(clock(page)).toBeVisible();
    expect(questions).toEqual(Array(2).fill(translations.en.replaceCountdown));
  });

  test('a party that is over is replaced without a question', async ({ page }) => {
    await page.clock.setFixedTime(NOW);
    await openSite(page, 'en');
    await celebrate(page);
    // An unanswered question would be dismissed, and the celebration would stay.
    await page.goto('./?city=America/New_York');
    await expect(page.locator('#countdown-title')).toContainText('New York');
  });

  test('a countdown at a chosen time has a link too', async ({ page }) => {
    await page.clock.setFixedTime(NOW);
    await page.goto('./?at=2026-12-15T18:30Z');
    await expect(clock(page)).toBeVisible();
    expect(await savedTarget(page)).toEqual({ midnight: '2026-12-15T18:30:00.000Z', timeZone: null });
  });

  test('a link to a party that is over opens the start screen', async ({ page }) => {
    await page.clock.setFixedTime(NOW);
    await page.goto('./?at=2026-12-14T18:30Z&city=Asia/Tokyo');
    await expect(page.locator('#setup')).toBeVisible();
    await expect(page).not.toHaveURL(/at=|city/);
  });

  test('a reset leaves the city', async ({ page }) => {
    await page.clock.setFixedTime(NOW);
    await page.goto('./?city=America/New_York');
    await expect(clock(page)).toBeVisible();
    expect(await savedTarget(page)).toEqual(inNewYork);

    await page.locator('#reset').dblclick();
    await expect(page.locator('#setup')).toBeVisible();
    await expect(page).not.toHaveURL(/city/);
  });

  test('a guest who is a little late joins the celebration', async ({ page }) => {
    await page.clock.setFixedTime(new Date('2027-01-01T05:02:00Z'));
    await page.goto('./?city=America/New_York');
    await expect(page.locator('#celebration')).toBeVisible();
    await expect(page.locator('#year')).toHaveText('2027');
  });

  test('an unknown city opens the start screen', async ({ page }) => {
    await page.clock.setFixedTime(NOW);
    await page.goto('./?city=Mars/Olympus');
    await expect(page.locator('#setup')).toBeVisible();
    await expect(page).not.toHaveURL(/city/);
  });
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

test('the start buttons have their place before the scripts arrive, so that nothing jumps', async ({ page }) => {
  const heightOfPresets = () => page.locator('#presets').evaluate((presets) => presets.offsetHeight);
  await openSite(page, 'en');
  const height = await heightOfPresets();
  await page.route('**/js/main.js', (route) => route.abort());
  await page.reload();
  await expect(page.locator('#presets button')).toHaveCount(0);
  expect(await heightOfPresets()).toBe(height);
});
