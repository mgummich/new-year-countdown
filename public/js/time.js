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

/** The year to celebrate: next year in the second half of a year, otherwise the current one. */
export function yearToCelebrate(date) {
  return date.getFullYear() + (date.getMonth() >= 6 ? 1 : 0);
}
