import assert from 'node:assert/strict';
import { test } from 'node:test';
import { isPlayKey } from '../public/js/game/keys.js';
import { StartSignal } from '../public/js/game/start-signal.js';

const press = (signal, ...times) => times.map((time) => signal.press(time));

test('five quick presses start the game, and the next one counts as the first', () => {
  const signal = new StartSignal({ presses: 5, maxPauseMs: 1500 });
  assert.deepEqual(press(signal, 0, 100, 1600, 1700, 1800, 1900), [4, 3, 2, 1, 0, 4]);
});

test('after a long pause, counting starts again', () => {
  const signal = new StartSignal({ presses: 5, maxPauseMs: 1500 });
  assert.deepEqual(press(signal, 0, 100, 200, 300, 1801, 1900), [4, 3, 2, 1, 4, 3]);
});

test('space, enter and the arrows play, unless a control or a shortcut needs them', () => {
  /** An element inside the given one. */
  const inside = (name) => ({ closest: (selector) => (selector.split(', ').includes(name) ? {} : null) });
  const isPlay = (key, place = 'body', options = {}) => isPlayKey({ key, target: inside(place), ...options });

  for (const key of [' ', 'Enter', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight']) {
    assert.ok(isPlay(key), key);
    assert.ok(!isPlay(key, 'dialog'), key);
    assert.ok(!isPlay(key, 'select'), key);
    assert.equal(isPlay(key, 'button'), key.startsWith('Arrow'), key);
    for (const modifier of ['repeat', 'altKey', 'ctrlKey', 'metaKey']) {
      assert.ok(!isPlay(key, 'body', { [modifier]: true }), `${modifier} ${key}`);
    }
  }
  assert.ok(!isPlay('a'));
});
