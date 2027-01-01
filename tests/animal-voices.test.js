import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ANIMAL_VOICES } from '../public/js/device/animal-voices.js';
import { cities } from '../public/js/scenery/cities.js';
import { drawDoodle } from '../public/js/scenery/doodle/scenes.js';

test('every figure that hops has a voice, and every voice a figure', () => {
  const used = [null, ...Object.keys(cities)].flatMap((timeZone) => {
    const { scenery, foreground } = drawDoodle(timeZone);
    return [...(scenery + foreground).matchAll(/data-toy="([^"]*)"/g)].map((match) => match[1]);
  });
  assert.deepEqual([...new Set(used)].sort(), Object.keys(ANIMAL_VOICES).sort());
});

for (const [name, { wave, loudness, calls }] of Object.entries(ANIMAL_VOICES)) {
  test(`${name}: short, and in the range of phone speakers and ears`, () => {
    assert.ok(['sine', 'triangle', 'sawtooth'].includes(wave));
    assert.ok(loudness > 0 && loudness <= 0.3);
    // Phones cannot play deep tones; only rough waves have overtones that are still heard.
    const lowest = wave === 'sawtooth' ? 80 : 220;
    for (const [from, to] of calls) {
      assert.ok(Math.min(from, to) >= lowest && Math.max(from, to) <= 4000);
    }
    assert.ok(calls.reduce((sum, [, , seconds]) => sum + seconds, 0) <= 2);
  });
}
