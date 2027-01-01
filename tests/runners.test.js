import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { ANIMAL_VOICES } from '../public/js/device/animal-voices.js';
import { obstacles } from '../public/js/game/obstacles.js';
import { OBSTACLES } from '../public/js/game/run.js';
import { runners } from '../public/js/game/runners.js';
import { cities } from '../public/js/scenery/cities.js';
import { BLACK } from '../public/js/scenery/doodle/pen.js';

test('exactly the countries of the cities have an animal, each a different one', () => {
  const countries = new Set(Object.values(cities).map(({ country }) => country));
  assert.deepEqual(Object.keys(runners).sort(), [...countries].sort());
  assert.equal(new Set(Object.values(runners)).size, countries.size);
});

test('every country has a name that browsers know', () => {
  const names = new Intl.DisplayNames(['en'], { type: 'region' });
  for (const country of Object.keys(runners)) assert.notEqual(names.of(country), country);
});

test('every animal is completely drawn and has a voice', () => {
  for (const [country, drawing] of Object.entries(runners)) {
    assert.doesNotMatch(drawing, /undefined|NaN|null/, country);
    const voices = [...drawing.matchAll(/data-toy="([^"]*)"/g)].map(([, voice]) => voice);
    assert.equal(voices.length, 1, country);
    assert.ok(Object.hasOwn(ANIMAL_VOICES, voices[0]), country);
  }
});

test('the print knows which colour of the drawings to fill with ink', async () => {
  const css = await readFile(new URL('../public/css/style.css', import.meta.url), 'utf8');
  assert.ok(css.includes(`#game-scene [fill='${BLACK}']`));
});

test('every obstacle of the rules has a drawing', () => {
  assert.deepEqual(Object.keys(obstacles), Object.keys(OBSTACLES));
  for (const drawing of Object.values(obstacles)) assert.doesNotMatch(drawing, /undefined|NaN|null/);
});
