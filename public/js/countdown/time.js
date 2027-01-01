/** Pure time calculations. No DOM and no hidden clock, so everything is unit-testable. */

const SECONDS_PER_DAY = 86_400;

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

/** What to offer as a start time: `preferredTime` ("HH:MM") while it is still to come today, then the next half hour. */
export function suggestStartTime(preferredTime, now) {
  const isToday = new Date(nextOccurrence(preferredTime, now)).getDate() === now.getDate();
  if (isToday) return preferredTime;
  const nextHalfHour = new Date(now);
  nextHalfHour.setMinutes(now.getMinutes() < 30 ? 30 : 60);
  return [nextHalfHour.getHours(), nextHalfHour.getMinutes()].map((part) => String(part).padStart(2, '0')).join(':');
}

/**
 * Next real New Year in a time zone such as "Asia/Tokyo".
 * @returns {number} epoch milliseconds
 */
export function nextNewYear(timeZone, now) {
  const wallClockMs = createWallClock(timeZone);
  const midnightInUtc = Date.UTC(new Date(wallClockMs(now)).getUTCFullYear() + 1, 0, 1);
  // Use the offset at New Year, not today's: summer time may make them differ.
  const offsetMs = wallClockMs(midnightInUtc) - midnightInUtc;
  return midnightInUtc - offsetMs;
}

/**
 * Creating the format takes much longer than using it, and suggestCity() asks for every city.
 * @param {string} [timeZone] by default the one of the device
 * @returns {(moment: Date|number) => number} what a wall clock in the time zone shows, read as if it were UTC
 */
function createWallClock(timeZone) {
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
  return (moment) => {
    const part = Object.fromEntries(format.formatToParts(moment).map(({ type, value }) => [type, Number(value)]));
    return Date.UTC(part.year, part.month - 1, part.day, part.hour, part.minute, part.second);
  };
}

/**
 * The year that begins at the target: the one after the year that is ending just before it.
 * So a pretend New Year on 1 January 2027 already celebrates 2028.
 * @param {number} targetMs
 * @param {string|null} [timeZone] of a real New Year; null for a pretend one, which follows the device
 */
export function yearToCelebrate(targetMs, timeZone = null) {
  return new Date(createWallClock(timeZone ?? undefined)(targetMs - 1)).getUTCFullYear() + 1;
}
