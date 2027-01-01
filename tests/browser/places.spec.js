import { config } from '../../public/js/config.js';
import { languages, textDirection } from '../../public/js/interface/i18n.js';
import { cities } from '../../public/js/scenery/cities.js';
import { translations } from '../translations.js';
import { dialogProblems, gameProblems, hintProblems, setupProblems, stageProblems, toolbarProblems } from './layout.js';
import { celebrate, expect, NOW, openSite, pressKey, startCity, startGame, test, wrongTexts } from './site.js';
import { offerOnlyCopying, useWideSystemFonts } from './stand-ins.js';

test.beforeEach(({ page }) => page.clock.setFixedTime(NOW));

for (const language of languages) {
  test(`language ${language}: texts and layout`, async ({ page }) => {
    await useWideSystemFonts(page);
    await openSite(page, language);
    await expect(page.locator('html')).toHaveAttribute('dir', textDirection(language));
    expect(await wrongTexts(page, language)).toEqual([]);
    await page.locator('.about summary').click();
    expect(await setupProblems(page)).toEqual([]);
    expect(await toolbarProblems(page)).toEqual([]);

    await page.locator('#presets button').first().click();
    await expect(page.locator('#countdown')).toBeVisible();
    expect(await stageProblems(page, 'countdown')).toEqual([]);
    expect(await toolbarProblems(page)).toEqual([]);

    await pressKey(page, 'Space', config.gameStart.hintFromPress);
    expect(await hintProblems(page)).toEqual([]);
    await startGame(page);
    expect(await gameProblems(page)).toEqual([]);
    expect(await toolbarProblems(page)).toEqual([]);
    await page.locator('#stop-game').click();

    // These two labels are often longer than the usual ones.
    await page.locator('#sound').click();
    await page.locator('#reset').click();
    expect(await toolbarProblems(page)).toEqual([]);

    await celebrate(page);
    expect(await stageProblems(page, 'celebration')).toEqual([]);

    await offerOnlyCopying(page);
    await page.goto(`./?lang=${language}&city=America/Argentina/Buenos_Aires`);
    await page.locator('#show-qr-code').click();
    expect(await dialogProblems(page)).toEqual([]);
    expect(await toolbarProblems(page)).toEqual([]);
    await page.locator('#qr-dialog button').click();
    for (const label of ['shareLink', 'linkCopied']) {
      await expect(page.locator('#share')).toHaveText(translations[language][label]);
      expect(await stageProblems(page, 'countdown')).toEqual([]);
      expect(await toolbarProblems(page)).toEqual([]);
      await page.locator('#share').click();
    }
  });
}

// The visitor's language stays; only the second greeting at midnight is in the city's.
for (const [timeZone, { language }] of Object.entries(cities)) {
  test(`city ${timeZone}: texts and layout`, async ({ page }) => {
    await openSite(page, 'de');
    await startCity(page, timeZone);
    await expect(page.locator('html')).toHaveAttribute('lang', 'de');
    const { newYearIn, [timeZone]: city } = translations.de;
    await expect(page.locator('#countdown-title')).toHaveText(newYearIn.replace('{city}', city));
    await expect(page.locator('#second-greeting')).toHaveText(
      language === 'de' ? '' : translations[language].happyNewYear,
    );
    expect(await wrongTexts(page, 'de')).toEqual([]);
    expect(await stageProblems(page, 'countdown')).toEqual([]);
    expect(await toolbarProblems(page)).toEqual([]);
  });
}
