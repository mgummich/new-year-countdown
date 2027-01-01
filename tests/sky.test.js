import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Sky } from '../public/js/scenery/sky.js';

/** Starts a still sky (reduced motion) and records where the snowflakes are drawn. */
function startSky(t, { width, height, context: ownContext }) {
  const flakes = [];
  const recorder = new Proxy({}, { get: (_, name) => (name === 'arc' ? (x, y) => flakes.push([x, y]) : () => {}) });
  t.after(() => {
    for (const name of ['innerWidth', 'innerHeight', 'devicePixelRatio', 'addEventListener']) delete globalThis[name];
  });
  let onResize;
  Object.assign(globalThis, {
    innerWidth: width,
    innerHeight: height,
    devicePixelRatio: 1,
    addEventListener: (_, listener) => (onResize = listener),
  });
  const sky = new Sky({ getContext: () => ownContext ?? recorder }, { reducedMotion: true });
  sky.start();
  const resizeTo = (newWidth, newHeight) => {
    flakes.length = 0;
    Object.assign(globalThis, { innerWidth: newWidth, innerHeight: newHeight });
    onResize();
    return [...flakes];
  };
  return { sky, initial: [...flakes], resizeTo };
}

test('stars and snow keep their place when the window changes', (t) => {
  const { initial, resizeTo } = startSky(t, { width: 400, height: 800 });
  assert.deepEqual(
    resizeTo(800, 400),
    initial.map(([x, y]) => [x * 2, y / 2]),
  );
});

test('with reduced motion, midnight shows one still picture, also after turning the phone', (t) => {
  let fills = 0;
  const context = new Proxy({}, { get: (_, name) => () => (fills += name === 'fill' ? 1 : 0), set: () => true });
  const { sky, resizeTo } = startSky(t, { width: 400, height: 800, context });
  const countFills = (action) => {
    fills = 0;
    action();
    return fills;
  };
  const quiet = countFills(() => sky.setCelebrating(false));
  const still = countFills(() => sky.setCelebrating(true));
  assert.ok(still > quiet + 100);
  assert.equal(
    countFills(() => resizeTo(800, 400)),
    still,
  );
});

test('snow spreads out once a window without a size gets one', (t) => {
  const { resizeTo } = startSky(t, { width: 0, height: 0 });
  const columns = new Set(resizeTo(800, 400).map(([x]) => x));
  assert.ok(columns.size > 1);
});
