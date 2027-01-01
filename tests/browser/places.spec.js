import { languages, textDirection } from '../../public/js/interface/i18n.js';
import { cities } from '../../public/js/scenery/cities.js';
import { translations } from '../translations.js';
import { setupProblems, stageProblems, toolbarProblems } from './layout.js';
import { celebrate, expect, NOW, openSite, startCity, test, wrongTexts } from './site.js';

test.beforeEach(({ page }) => page.clock.setFixedTime(NOW));

for (const language of languages) {
  test(`language ${language}: texts and layout`, async ({ page }) => {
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

    // These two labels are often longer than the usual ones.
    await page.locator('#sound').click();
    await page.locator('#reset').click();
    expect(await toolbarProblems(page)).toEqual([]);

    await celebrate(page);
    expect(await stageProblems(page, 'celebration')).toEqual([]);
  });
}

for (const [timeZone, { language }] of Object.entries(cities)) {
  test(`city ${timeZone}: texts and layout`, async ({ page }) => {
    await openSite(page, 'de');
    await startCity(page, timeZone);
    await expect(page.locator('html')).toHaveAttribute('lang', language);
    const { newYearIn, [timeZone]: city } = translations[language];
    await expect(page.locator('#countdown-title')).toHaveText(newYearIn.replace('{city}', city));
    expect(await wrongTexts(page, language)).toEqual([]);
    expect(await stageProblems(page, 'countdown')).toEqual([]);
    expect(await toolbarProblems(page)).toEqual([]);
  });
}
