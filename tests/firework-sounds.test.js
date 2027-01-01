import assert from 'node:assert/strict';
import { test } from 'node:test';
import { FIREWORK_SOUNDS } from '../public/js/device/firework-sounds.js';
import { BURSTS, FRAGMENTS } from '../public/js/scenery/fireworks/bursts.js';

const SAMPLE_RATE = 8000;
const loudest = (samples) => samples.reduce((peak, sample) => Math.max(peak, Math.abs(sample)), 0);

test('every firework has a sound, and every sound a firework', () => {
  const used = new Set([...Object.values(BURSTS), ...Object.values(FRAGMENTS)].map(({ sound }) => sound));
  assert.deepEqual([...used].sort(), Object.keys(FIREWORK_SOUNDS).sort());
});

for (const [name, { seconds, samples }] of Object.entries(FIREWORK_SOUNDS)) {
  test(`${name}: can be heard, does not distort and fades to silence`, () => {
    const recording = samples(SAMPLE_RATE);
    assert.equal(recording.length, Math.floor(seconds * SAMPLE_RATE));
    const peak = loudest(recording);
    assert.ok(peak > 0.3 && peak <= 1, `peak ${peak}`);
    // An abrupt end would click.
    assert.ok(loudest(recording.slice(-SAMPLE_RATE / 100)) < 0.02);
  });
}
