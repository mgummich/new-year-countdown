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

/** Starts a moving sky. `run` lets time pass and returns how many frames were drawn. */
function startMovingSky(t, options) {
  let framesDrawn = 0;
  const context = new Proxy(
    {},
    { get: (_, name) => () => (framesDrawn += name === 'clearRect' ? 1 : 0), set: () => true },
  );
  t.after(() => {
    for (const name of ['innerWidth', 'innerHeight', 'devicePixelRatio', 'addEventListener', 'requestAnimationFrame'])
      delete globalThis[name];
  });
  let drawFrame;
  let resize;
  Object.assign(globalThis, {
    innerWidth: 400,
    innerHeight: 800,
    devicePixelRatio: 1,
    addEventListener: (_, listener) => (resize = listener),
    requestAnimationFrame: (callback) => (drawFrame = callback),
  });
  const sky = new Sky({ getContext: () => context }, options);
  sky.start();
  let now = 0;
  const run = (milliseconds) => {
    framesDrawn = 0;
    for (const end = now + milliseconds; now < end; now += 20) drawFrame(now);
    return framesDrawn;
  };
  return { sky, run, resize: () => resize() };
}

test('a firework sounds from the side where it bursts', (t) => {
  const sides = [];
  const { sky, run } = startMovingSky(t, { onSound: (_, { side }) => sides.push(side) });
  for (const x of [0, 200, 400]) sky.launchRocket(x, 300);
  run(1500);
  assert.deepEqual(sides.slice(0, 3), [-1, 0, 1]);
});

test('a sky in which nothing moves is not drawn again', (t) => {
  const { sky, run, resize } = startMovingSky(t);
  assert.equal(run(1000), 50, 'snow moves in every frame');

  sky.setSnowing(false);
  assert.equal(run(1000), 1, 'once, to remove the snow');
  assert.equal(run(1000), 0);

  const colors = { paper: '#fff', ink: '#000', star: '#000', sparks: ['#000'] };
  for (const change of [resize, () => sky.setColors(colors), () => sky.setSnowing(false)]) {
    change();
    assert.equal(run(1000), 1);
  }

  sky.scatterStars(200, 300);
  assert.ok(run(10_000) > 10);
  assert.equal(run(1000), 0, 'the stars are gone');

  sky.setCelebrating(true);
  assert.equal(run(5000), 250);
  sky.setCelebrating(false);
  assert.equal(run(1000), 1, 'once, to remove the fireworks');
});

test('only slow devices get a coarser picture', (t) => {
  const context = new Proxy({}, { get: () => () => {}, set: () => true });
  t.after(() => {
    for (const name of ['innerWidth', 'innerHeight', 'devicePixelRatio', 'addEventListener', 'requestAnimationFrame'])
      delete globalThis[name];
  });
  let drawFrame;
  Object.assign(globalThis, {
    innerWidth: 400,
    innerHeight: 800,
    devicePixelRatio: 3,
    addEventListener: () => {},
    requestAnimationFrame: (callback) => (drawFrame = callback),
  });
  const widthAfterFrames = (frameMs) => {
    const canvas = { getContext: () => context };
    new Sky(canvas).start();
    // One long pause, as after returning from another tab, must not count as slow.
    for (let frame = 0; frame < 120; frame++) drawFrame(frame * frameMs + (frame > 60 ? 5000 : 0));
    return canvas.width;
  };
  assert.equal(widthAfterFrames(1000 / 60), 800);
  assert.equal(widthAfterFrames(1000 / 25), 400);
});

test('snow spreads out once a window without a size gets one', (t) => {
  const { resizeTo } = startSky(t, { width: 0, height: 0 });
  const columns = new Set(resizeTo(800, 400).map(([x]) => x));
  assert.ok(columns.size > 1);
});
