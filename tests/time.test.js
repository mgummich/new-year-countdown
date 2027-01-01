import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  clockHandAngles,
  formatClock,
  nextNewYear,
  nextOccurrence,
  pretendSecondOfDay,
  secondsUntil,
  suggestStartTime,
  yearToCelebrate,
} from '../public/js/countdown/time.js';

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

test('suggestStartTime offers the preferred time, later the next half hour', () => {
  const suggestAt = (hours, minutes) => suggestStartTime('19:00', new Date(2026, 11, 31, hours, minutes));
  assert.equal(suggestAt(8, 0), '19:00');
  assert.equal(suggestAt(18, 59), '19:00');
  assert.equal(suggestAt(19, 0), '19:30');
  assert.equal(suggestAt(20, 45), '21:00');
  assert.equal(suggestAt(23, 40), '00:00');
});

test('nextNewYear finds midnight on 1 January in the given time zone', () => {
  const nextIn = (timeZone, now) => new Date(nextNewYear(timeZone, new Date(now))).toISOString();
  const lateOnNewYearsEve = '2026-12-31T22:40:00Z';
  assert.equal(nextIn('Europe/Berlin', lateOnNewYearsEve), '2026-12-31T23:00:00.000Z');
  assert.equal(nextIn('America/New_York', lateOnNewYearsEve), '2027-01-01T05:00:00.000Z');
  assert.equal(nextIn('Asia/Tokyo', lateOnNewYearsEve), '2027-12-31T15:00:00.000Z', 'already 2027 there');
  assert.equal(nextIn('Europe/Berlin', '2026-12-31T23:00:00Z'), '2027-12-31T23:00:00.000Z', 'exactly at midnight');
});

test('nextNewYear handles summer time and half-hour offsets', () => {
  const nextIn = (timeZone) => new Date(nextNewYear(timeZone, new Date('2026-07-01T12:00:00Z'))).toISOString();
  assert.equal(nextIn('Europe/Berlin'), '2026-12-31T23:00:00.000Z');
  assert.equal(nextIn('Australia/Sydney'), '2026-12-31T13:00:00.000Z');
  assert.equal(nextIn('Asia/Kolkata'), '2026-12-31T18:30:00.000Z');
  assert.equal(nextIn('Pacific/Kiritimati'), '2026-12-31T10:00:00.000Z');
});

test('yearToCelebrate names the year after the one that is ending', () => {
  const localYear = (...date) => yearToCelebrate(new Date(...date).getTime());
  assert.equal(localYear(2026, 6, 1, 19), 2027);
  assert.equal(localYear(2026, 11, 31, 20), 2027);
  assert.equal(localYear(2027, 0, 1), 2027, 'exactly at the real midnight');
  assert.equal(localYear(2027, 0, 1, 19), 2028, 'already 2027');
  assert.equal(localYear(2027, 4, 1, 19), 2028);
});

test('yearToCelebrate follows the city of a real New Year, not the device', () => {
  for (const timeZone of ['Pacific/Kiritimati', 'Europe/Berlin', 'America/New_York', 'Pacific/Pago_Pago']) {
    assert.equal(yearToCelebrate(nextNewYear(timeZone, new Date('2026-12-15T12:00:00Z')), timeZone), 2027, timeZone);
  }
});
