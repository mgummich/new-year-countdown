import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { cities } from '../public/js/scenery/cities.js';
import { translations } from '../public/js/interface/i18n.js';
import { nextNewYear } from '../public/js/countdown/time.js';

test('every city has a known time zone, a name and a supported language', () => {
  for (const [timeZone, city] of Object.entries(cities)) {
    assert.doesNotThrow(() => new Intl.DateTimeFormat('en', { timeZone }), timeZone);
    assert.ok(translations.de[timeZone], timeZone);
    assert.ok(translations[city.language], `${timeZone}: ${city.language}`);
  }
});

test('the cities are listed in the order in which New Year reaches them', () => {
  const now = new Date('2026-12-30T12:00:00Z');
  const arrivals = Object.keys(cities).map((timeZone) => nextNewYear(timeZone, now));
  assert.deepEqual(
    arrivals,
    arrivals.toSorted((a, b) => a - b),
  );
});

test('every city has a complete scene of its own', async () => {
  const html = await readFile(new URL('../public/index.html', import.meta.url), 'utf8');
  const scenes = Object.entries(cities).map(([timeZone, { ground, tower, landmarks }]) => {
    assert.ok(html.includes(`<pattern id="${ground}"`), `${timeZone}: ${ground}`);
    const markup = [tower, ...landmarks].join('');
    assert.doesNotMatch(markup, /undefined|NaN|null/, timeZone);
    return markup;
  });
  assert.equal(new Set(scenes).size, scenes.length);
});
