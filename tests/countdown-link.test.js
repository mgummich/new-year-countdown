import assert from 'node:assert/strict';
import { test } from 'node:test';
import { countdownParameters, readCountdownLink, withParameters } from '../public/js/sharing/countdown-link.js';

const PAGE = 'https://example.test/countdown/';
const NOW_MS = Date.parse('2026-12-31T16:00Z');
const evening = Date.parse('2026-12-31T18:30Z');

const read = (query, { canFollow = true } = {}) =>
  readCountdownLink(PAGE + query, { isCity: (name) => name === 'Asia/Tokyo', earliestMs: NOW_MS, canFollow });

test('a link survives the way to another device', () => {
  const countdowns = [
    { targetMs: evening, timeZone: null, sessionId: null },
    { targetMs: evening + 12_345, timeZone: 'Asia/Tokyo', sessionId: 'abc' },
  ];
  for (const countdown of countdowns) {
    const { search } = new URL(withParameters(PAGE, countdownParameters(countdown)));
    assert.deepEqual(read(search), countdown);
  }
});

test('links are easy to read and keep other parameters', () => {
  const parameters = countdownParameters({ targetMs: evening, timeZone: 'Asia/Tokyo', sessionId: null });
  assert.equal(withParameters(`${PAGE}?lang=de`, parameters), `${PAGE}?lang=de&at=2026-12-31T18:30Z&city=Asia/Tokyo`);
  const none = countdownParameters({ targetMs: null, timeZone: null, sessionId: null });
  assert.equal(withParameters(`${PAGE}?at=1&city=2&session=3`, none), PAGE);
});

test('a city alone means its next New Year', () => {
  const targetMs = Date.parse('2027-12-31T15:00Z'); // In Tokyo, 2027 has already begun.
  assert.deepEqual(read('?city=Asia/Tokyo'), { targetMs, timeZone: 'Asia/Tokyo', sessionId: null });
});

test('links without a countdown, with nonsense or from an old party are ignored', () => {
  for (const query of ['', '?at=soon', '?city=Mars/Olympus', '?at=2025-12-31T18:30Z', '?at=']) {
    assert.equal(read(query), null, query);
  }
});

test('the session of an old link can still be followed, but only where there are sessions', () => {
  const link = '?at=2025-12-31T18:30Z&session=abc';
  assert.deepEqual(read(link), { targetMs: null, timeZone: null, sessionId: 'abc' });
  assert.equal(read(link, { canFollow: false }), null);
});
