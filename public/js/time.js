/** Pure time calculations. No DOM and no hidden clock, so everything is unit-testable. */

export const SECONDS_PER_DAY = 86_400;

/** Whole seconds until `targetMs`; zero or negative once midnight has struck. */
export function secondsUntil(targetMs, nowMs) {
  return Math.ceil((targetMs - nowMs) / 1000);
}

/** Time of day (in seconds) that the pretend clock shows, so that it reaches 24:00 at the target. */
export function pretendSecondOfDay(remainingSeconds) {
  return (((SECONDS_PER_DAY - remainingSeconds) % SECONDS_PER_DAY) + SECONDS_PER_DAY) % SECONDS_PER_DAY;
}

export function formatClock(secondOfDay) {
  const parts = [secondOfDay / 3600, (secondOfDay / 60) % 60, secondOfDay % 60];
  return parts.map((part) => String(Math.floor(part)).padStart(2, '0')).join(':');
}

/** Rotation of the analogue clock hands in degrees. */
export function clockHandAngles(secondOfDay) {
  return {
    hour: (secondOfDay / 120) % 360,
    minute: (secondOfDay / 10) % 360,
    second: (secondOfDay * 6) % 360,
  };
}

/**
 * Next moment at which the local wall clock shows `time` ("HH:MM"), today or tomorrow.
 * @returns {number} epoch milliseconds
 */
export function nextOccurrence(time, now) {
  const [hours, minutes] = time.split(':').map(Number);
  const candidate = new Date(now);
  candidate.setHours(hours, minutes, 0, 0);
  if (candidate <= now) candidate.setDate(candidate.getDate() + 1);
  return candidate.getTime();
}

/**
 * Next real New Year in a time zone such as "Asia/Tokyo".
 * @returns {number} epoch milliseconds
 */
export function nextNewYear(timeZone, now) {
  const midnightInUtc = Date.UTC(new Date(wallClockMs(timeZone, now)).getUTCFullYear() + 1, 0, 1);
  // Use the offset at New Year, not today's: summer time may make them differ.
  const offsetMs = wallClockMs(timeZone, midnightInUtc) - midnightInUtc;
  return midnightInUtc - offsetMs;
}

/** What a wall clock in the time zone shows, read as if it were UTC. */
function wallClockMs(timeZone, moment) {
  const format = new Intl.DateTimeFormat('en', {
    timeZone,
    hourCycle: 'h23',
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
    hour: 'numeric',
    minute: 'numeric',
    second: 'numeric',
  });
  const part = Object.fromEntries(format.formatToParts(moment).map(({ type, value }) => [type, Number(value)]));
  return Date.UTC(part.year, part.month - 1, part.day, part.hour, part.minute, part.second);
}

/** The year to celebrate: next year in the second half of a year, otherwise the current one. */
export function yearToCelebrate(date) {
  return date.getFullYear() + (date.getMonth() >= 6 ? 1 : 0);
}
