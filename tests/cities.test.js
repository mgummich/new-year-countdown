import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { cities, suggestCity } from '../public/js/scenery/cities.js';
import { nextNewYear } from '../public/js/countdown/time.js';
import { cityNames, interfaceTexts } from './translations.js';

test('every city has a known time zone and a supported language', () => {
  for (const [timeZone, city] of Object.entries(cities)) {
    assert.doesNotThrow(() => new Intl.DateTimeFormat('en', { timeZone }), timeZone);
    assert.ok(interfaceTexts[city.language], `${timeZone}: ${city.language}`);
  }
});

test('every language names exactly the cities, in files of their own', () => {
  for (const [language, names] of Object.entries(cityNames)) {
    assert.deepEqual(Object.keys(names).sort(), Object.keys(cities).sort(), language);
    assert.ok(!Object.keys(interfaceTexts[language]).some((key) => key.includes('/')), language);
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

test('a city celebrates in every whole-hour time zone from UTC+14 to UTC-11', () => {
  const midnightInUtc = Date.UTC(2027, 0, 1);
  const now = new Date('2026-12-30T12:00:00Z');
  const offsets = new Set(Object.keys(cities).map((zone) => (midnightInUtc - nextNewYear(zone, now)) / 3_600_000));
  for (let offset = 14; offset >= -11; offset--) assert.ok(offsets.has(offset), `UTC${offset}`);
});

test('suggestCity prefers the own time zone, then a city that shares midnight and language', () => {
  const suggest = (timeZone, language) => suggestCity({ timeZone, language, now: new Date('2026-12-30T12:00:00Z') });
  assert.equal(suggest('Europe/Rome', 'de'), 'Europe/Rome');
  assert.equal(suggest('Europe/Vienna', 'de'), 'Europe/Berlin');
  assert.equal(suggest('Europe/Brussels', 'fr'), 'Europe/Paris');
  assert.equal(suggest('America/Toronto', 'fr'), 'America/New_York', 'same midnight beats same language');
  assert.equal(suggest('Asia/Kathmandu', 'en'), Object.keys(cities)[0], 'nobody shares this midnight');
});
