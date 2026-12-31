import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Countdown, Phase } from '../public/js/countdown/countdown.js';

function createFixture(t) {
  const clock = { now: 0 };
  const states = [];
  const countdown = new Countdown({
    finalSeconds: 10,
    now: () => clock.now,
    onChange: ({ phase, remaining }) => states.push([phase, remaining]),
  });
  t.after(() => countdown.stop());
  const advanceTo = (ms) => {
    clock.now = ms;
    countdown.update();
  };
  return { countdown, states, advanceTo };
}

test('runs through all phases', (t) => {
  const { countdown, states, advanceTo } = createFixture(t);
  countdown.start(12_000);
  advanceTo(2_000);
  advanceTo(11_500);
  advanceTo(12_000);
  countdown.stop();
  assert.deepEqual(states, [
    [Phase.COUNTING, 12],
    [Phase.FINAL, 10],
    [Phase.FINAL, 1],
    [Phase.CELEBRATING, 0],
    [Phase.IDLE, 0],
  ]);
});

test('reports each second only once', (t) => {
  const { countdown, states, advanceTo } = createFixture(t);
  countdown.start(60_000);
  advanceTo(100);
  advanceTo(900);
  assert.equal(states.length, 1);
});

test('starts the celebration late after the device was asleep', (t) => {
  const { countdown, states, advanceTo } = createFixture(t);
  countdown.start(60_000);
  advanceTo(90_000);
  advanceTo(95_000);
  assert.deepEqual(states.at(-1), [Phase.CELEBRATING, -30]);
  assert.equal(states.length, 2);
});

test('can be restarted and ignores updates after stop', (t) => {
  const { countdown, states, advanceTo } = createFixture(t);
  countdown.start(60_000);
  countdown.stop();
  advanceTo(5_000);
  assert.equal(states.length, 2);
  countdown.start(65_000);
  assert.deepEqual(states.at(-1), [Phase.COUNTING, 60]);
});
