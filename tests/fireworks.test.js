import assert from 'node:assert/strict';
import { test } from 'node:test';
import { BURSTS, sparkAt } from '../public/js/scenery/fireworks/bursts.js';
import { Fireworks, MAX_SPARKS } from '../public/js/scenery/fireworks/fireworks.js';
import { SHOWS } from '../public/js/scenery/fireworks/shows.js';

const WIDTH = 400;
const HEIGHT = 800;
const FRAME_S = 1 / 60;

/** The same numbers on every run (mulberry32). */
function seededRandom(seed) {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let value = Math.imul(state ^ (state >>> 15), 1 | state);
    value = (value + Math.imul(value ^ (value >>> 7), 61 | value)) ^ value;
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

function setUp(seed = 1) {
  const bursts = [];
  const splits = [];
  const fireworks = new Fireworks({
    onBurst: (burst) => bursts.push(burst),
    onSplit: (split) => splits.push(split),
    random: seededRandom(seed),
  });
  fireworks.resize(WIDTH, HEIGHT);
  const run = (seconds) => {
    for (let time = 0; time < seconds; time += FRAME_S) fireworks.update(FRAME_S);
  };
  return { fireworks, bursts, splits, run };
}

/** Counts the filled shapes of one frame. */
function shapesDrawn(fireworks) {
  let fills = 0;
  const context = new Proxy({}, { get: (_, name) => () => (fills += name === 'fill' ? 1 : 0), set: () => true });
  fireworks.draw(context);
  return fills;
}

for (const [kind, burst] of Object.entries(BURSTS)) {
  test(`${kind}: sparks fly out from the centre and stay near the burst`, () => {
    const sparks = burst.sparks(seededRandom(1));
    assert.ok(sparks.length >= 8);
    for (const { dx, dy } of sparks) assert.ok(Math.hypot(dx, dy) <= 1.25, `${dx} ${dy}`);
    const spark = { ...burst, ...sparks[0], x: 50, y: 60, radius: 100 };
    assert.deepEqual(sparkAt(spark, 0), { x: 50, y: 60 });
    const end = sparkAt(spark, burst.life);
    assert.ok(Number.isFinite(end.x) && Number.isFinite(end.y));
  });
}

test('every kind of firework belongs to a show', () => {
  const shown = new Set(SHOWS.flatMap(({ kinds }) => kinds));
  assert.deepEqual([...shown].sort(), Object.keys(BURSTS).sort());
});

test('a tap sends one rocket that bursts where the finger was', () => {
  const { fireworks, bursts, run } = setUp();
  fireworks.launch(123, 234);
  run(3);
  assert.deepEqual(
    bursts.map(({ x, y }) => ({ x, y })),
    [{ x: 123, y: 234 }],
  );
});

test('a firework is heard when it bursts, and once more when its sparks split', () => {
  const { fireworks, bursts, splits, run } = setUp();
  fireworks.launch(200, 200, { kind: 'glitter' });
  run(1.5);
  assert.deepEqual(
    bursts.map(({ sound }) => sound),
    ['bang'],
  );
  assert.deepEqual(splits, []);
  run(2.5);
  assert.deepEqual(splits, [{ x: 200, sound: 'crackle' }]);
});

test('two fireworks that split at the same time are heard from both places', () => {
  const { fireworks, splits, run } = setUp();
  for (const x of [100, 300]) fireworks.launch(x, 200, { kind: 'crossette' });
  run(4);
  assert.deepEqual(
    splits.map(({ x }) => x),
    [100, 300],
  );
});

test('a celebration goes through every show, and through every kind of firework', () => {
  const { fireworks, bursts, run } = setUp();
  fireworks.start();
  run(150);
  assert.deepEqual(new Set(bursts.map(({ kind }) => kind)), new Set(Object.keys(BURSTS)));
  for (const { x, y } of bursts) assert.ok(x > 0 && x < WIDTH && y > 0 && y < HEIGHT * 0.6, `${x} ${y}`);
});

test('the sky is never empty for long', () => {
  const { fireworks, run } = setUp(7);
  fireworks.start();
  run(4);
  for (let second = 0; second < 120; second++) {
    run(1);
    assert.ok(shapesDrawn(fireworks) > 0, `second ${second}`);
  }
});

test('nothing flies before the celebration or after it', () => {
  const { fireworks, bursts, run } = setUp();
  run(5);
  assert.equal(bursts.length, 0);
  fireworks.start();
  run(5);
  assert.ok(bursts.length > 0);
  fireworks.stop();
  const before = bursts.length;
  run(5);
  assert.equal(bursts.length, before);
  assert.equal(shapesDrawn(fireworks), 0);
});

test('tapping wildly does not pile up more sparks than old phones can draw', () => {
  const { fireworks, bursts, run } = setUp();
  for (let tap = 0; tap < 100; tap++) fireworks.launch(200, 200);
  run(1.5);
  assert.equal(bursts.length, 100);
  assert.ok(shapesDrawn(fireworks) <= MAX_SPARKS + bursts.length);
});

test('a tap scatters stars at once; they fade and make no sound', () => {
  const { fireworks, bursts, splits, run } = setUp();
  fireworks.scatterStars(100, 100);
  assert.ok(shapesDrawn(fireworks) > 5);
  run(2);
  assert.equal(shapesDrawn(fireworks), 0);
  assert.deepEqual([...bursts, ...splits], []);
});
