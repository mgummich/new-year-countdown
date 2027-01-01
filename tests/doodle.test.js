import assert from 'node:assert/strict';
import { test } from 'node:test';
import { cities } from '../public/js/scenery/cities.js';
import { wobble } from '../public/js/scenery/doodle/pen.js';
import { drawDoodle } from '../public/js/scenery/doodle/scenes.js';

const numbersIn = (path) => path.match(/-?[\d.]+/g).map(Number);

test('the pen wobbles a little, and the same way every time', () => {
  const square = 'M0 0H100V100H0Z';
  assert.equal(wobble(square), wobble(square));
  assert.notEqual(wobble(square), square);
  for (const number of numbersIn(wobble(square))) assert.ok(number > -5 && number < 105, String(number));
});

test('shapes that share a corner still meet there', () => {
  const firstPoint = (path) => wobble(path).match(/^M(\S+ \S+?)(?=[A-Z])/)[1];
  assert.equal(firstPoint('M40 -20H90V0Z'), firstPoint('M40 -20V-80H0Z'));
});

test('relative and absolute paths give the same drawing', () => {
  assert.equal(
    wobble('M10 10h50v30l-20 5q5 5 9 9a4 4 0 0 1 8 0Z'),
    wobble('M10 10H60V40L40 45Q45 50 49 54A4 4 0 0 1 57 54Z'),
  );
});

test('the village and many cities have something that hops when tapped', () => {
  const toysIn = (timeZone) => {
    const { scenery, foreground } = drawDoodle(timeZone);
    return (scenery + foreground).split('data-toy').length - 1;
  };
  assert.equal(toysIn(null), 1); // The snowman.
  assert.equal(toysIn('Pacific/Auckland'), 2); // Kiwi and sheep.
  assert.equal(toysIn('Africa/Nairobi'), 3); // Lion, zebra and the giraffe in the sights.
  assert.ok(Object.keys(cities).filter(toysIn).length >= 15);
});

test('every place has a complete doodle of its own', () => {
  const scenes = [null, ...Object.keys(cities)].map((timeZone) => {
    const { scenery, tower, foreground } = drawDoodle(timeZone);
    const markup = scenery + tower + foreground;
    assert.ok(scenery && tower && foreground, String(timeZone));
    assert.doesNotMatch(markup, /undefined|NaN|null|\[object/, String(timeZone));
    return markup;
  });
  assert.equal(new Set(scenes).size, scenes.length);
});
