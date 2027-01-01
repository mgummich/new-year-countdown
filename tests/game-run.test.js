import assert from 'node:assert/strict';
import { test } from 'node:test';
import { config } from '../public/js/config.js';
import { OBSTACLES, Run } from '../public/js/game/run.js';

const FRAME_S = 1 / 60;
const VIEW = { behind: 100, ahead: 400 };

/** The same numbers every time, spread over 0 to 1. */
function seededRandom(seed) {
  let state = seed;
  return () => {
    state = (state * 16807) % 2147483647;
    return state / 2147483647;
  };
}

const advance = (run, seconds, view = VIEW) => {
  for (let time = 0; time < seconds; time += FRAME_S) run.advance(FRAME_S, view);
};

test('without a jump, the run ends at the first obstacle', () => {
  const run = new Run(config.gameLevels.normal, seededRandom(1));
  advance(run, 10);
  assert.ok(run.isOver);
  const { distance, score } = run;
  assert.ok(score > 0);
  advance(run, 1);
  assert.equal(run.distance, distance, 'nothing moves afterwards');
});

test('a jump goes up and lands again, and there is no second one in the air', () => {
  const run = new Run(config.gameLevels.normal, seededRandom(1));
  run.jump();
  advance(run, 0.3);
  const top = run.height;
  assert.ok(top > Math.max(...Object.values(OBSTACLES).map(({ height }) => height)));
  run.jump();
  advance(run, 0.2);
  assert.ok(run.height < top);
  advance(run, 0.4);
  assert.equal(run.height, 0);
  assert.ok(run.isOnGround);
});

test('a tap just before landing jumps again', () => {
  const run = new Run(config.gameLevels.normal, seededRandom(1));
  run.jump();
  advance(run, 0.65);
  assert.ok(run.height > 0);
  run.jump();
  advance(run, 0.2);
  assert.ok(run.height > 40);
});

test('the slowest and the fastest frames jump equally high', () => {
  const highest = (seconds) => {
    const run = new Run(config.gameLevels.normal, seededRandom(1));
    let top = 0;
    run.jump();
    for (let time = 0; time < 0.7; time += seconds) {
      run.advance(seconds, VIEW);
      top = Math.max(top, run.height);
    }
    return top;
  };
  assert.ok(Math.abs(highest(1 / 240) - highest(1 / 20)) < 5);
});

/**
 * Jumps so that the top of the jump is right above each obstacle, or `lateBy` seconds later.
 * @returns {Set<string>} the kinds of obstacles on the way
 */
function playPerfectly(rules, { seed, ahead, lateBy = 0 }) {
  const run = new Run(rules, seededRandom(seed));
  const secondsToTop = rules.jumpSpeed / rules.gravity;
  const seen = new Set();
  let before = 0;
  for (let time = 0; time < 120; time += FRAME_S) {
    const speed = (run.distance - before) / FRAME_S;
    before = run.distance;
    const next = run.obstacles.find(({ at }) => at > run.distance);
    if (next) seen.add(next.kind);
    if (next && run.isOnGround && next.at - run.distance < speed * (secondsToTop - lateBy)) run.jump();
    run.advance(FRAME_S, { behind: 100, ahead });
    assert.ok(!run.isOver, `seed ${seed}, after ${Math.round(time)} seconds`);
  }
  assert.ok(run.obstacles.length < 20, 'obstacles behind the animal are removed');
  return seen;
}
const SEEDS = Array.from({ length: 20 }, (_, index) => index + 1);

for (const [level, rules] of Object.entries(config.gameLevels)) {
  // On narrow phones and wide screens, where obstacles are placed long before the animal gets there.
  for (const ahead of [350, 3500]) {
    test(`${level}: whoever jumps in time gets past every obstacle, seeing ${ahead} units ahead`, () => {
      const possible = Object.keys(OBSTACLES).filter((kind) => OBSTACLES[kind].fromSpeed <= rules.maxSpeed);
      const seen = new Set(SEEDS.flatMap((seed) => [...playPerfectly(rules, { seed, ahead })]));
      assert.deepEqual([...seen].sort(), possible.sort());
    });
  }
}

test('the easy level forgives a tap that is a little early or late', () => {
  for (const lateBy of [-0.15, 0.15]) {
    for (const seed of SEEDS) playPerfectly(config.gameLevels.easy, { seed, ahead: 350, lateBy });
  }
});

test('the rules decide how fast a run is', () => {
  const distanceAfterOneSecond = (rules) => {
    const run = new Run({ ...config.gameLevels.normal, ...rules }, seededRandom(1));
    advance(run, 1);
    return run.distance;
  };
  assert.ok(distanceAfterOneSecond({ startSpeed: 200 }) < distanceAfterOneSecond({ startSpeed: 300 }));
  assert.ok(distanceAfterOneSecond({ acceleration: 50 }) > distanceAfterOneSecond({ acceleration: 0 }));
  assert.ok(distanceAfterOneSecond({ maxSpeed: 250 }) < 260);
});
