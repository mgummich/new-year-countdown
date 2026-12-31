import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  clockHandAngles,
  formatClock,
  nextOccurrence,
  pretendSecondOfDay,
  secondsUntil,
  yearToCelebrate,
} from '../public/js/time.js';

test('secondsUntil rounds up, so zero is shown exactly at the target', () => {
  assert.equal(secondsUntil(10_000, 9_001), 1);
  assert.equal(secondsUntil(10_000, 10_000), 0);
  assert.equal(secondsUntil(10_000, 12_000), -2);
});

test('the pretend clock reaches midnight at the target', () => {
  assert.equal(formatClock(pretendSecondOfDay(600)), '23:50:00');
  assert.equal(formatClock(pretendSecondOfDay(1)), '23:59:59');
  assert.equal(formatClock(pretendSecondOfDay(0)), '00:00:00');
  assert.equal(formatClock(pretendSecondOfDay(25 * 3600)), '23:00:00');
});

test('clockHandAngles matches an analogue clock', () => {
  assert.deepEqual(clockHandAngles(0), { hour: 0, minute: 0, second: 0 });
  assert.deepEqual(clockHandAngles(21 * 3600 + 30 * 60 + 15), { hour: 285.125, minute: 181.5, second: 90 });
});

test('nextOccurrence picks today or tomorrow', () => {
  const now = new Date(2026, 11, 31, 21, 30);
  assert.equal(nextOccurrence('22:00', now), new Date(2026, 11, 31, 22, 0).getTime());
  assert.equal(nextOccurrence('21:30', now), new Date(2027, 0, 1, 21, 30).getTime());
  assert.equal(nextOccurrence('00:00', now), new Date(2027, 0, 1).getTime());
});

test('yearToCelebrate is right before and after the real midnight', () => {
  assert.equal(yearToCelebrate(new Date(2026, 11, 31, 20)), 2027);
  assert.equal(yearToCelebrate(new Date(2027, 0, 1, 0)), 2027);
});
