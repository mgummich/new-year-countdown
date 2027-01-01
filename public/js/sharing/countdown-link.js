/** Countdowns as parameters of an address. No DOM, so everything is unit-testable. */
import { nextNewYear } from '../countdown/time.js';

/** A SHA-256 hash in base64url. The server accepts nothing else; tests check that both agree. */
export const isSessionId = (id) => /^[\w-]{43}$/.test(id);

/** @param {Record<string, string|null>} parameters null removes one */
export function withParameters(address, parameters) {
  const url = new URL(address);
  for (const [name, value] of Object.entries(parameters)) {
    if (value === null) url.searchParams.delete(name);
    else url.searchParams.set(name, value);
  }
  // Slashes and colons are allowed here, and `?city=Asia/Tokyo` is easier to read and to type.
  url.search = url.searchParams.toString().replaceAll('%2F', '/').replaceAll('%3A', ':');
  return url.href;
}

/** `targetMs` is null if no countdown runs, `sessionId` if nobody is followed. */
export function countdownParameters({ targetMs, timeZone, sessionId }) {
  return {
    at: targetMs === null ? null : new Date(targetMs).toISOString().replace(/(:00)?\.000Z$/, 'Z'),
    city: timeZone,
    session: sessionId,
  };
}

/**
 * @param {string} address
 * @param {object} options
 * @param {(timeZone: string) => boolean} options.isCity
 * @param {number} options.earliestMs countdowns that ended before are over
 * @param {boolean} options.canFollow whether this copy of the site has live sessions
 * @returns {{targetMs: number|null, timeZone: string|null, sessionId: string|null}|null}
 *   null without a countdown; `targetMs` is null if only the session is left
 */
export function readCountdownLink(address, { isCity, earliestMs, canFollow }) {
  const { searchParams } = new URL(address);
  const session = searchParams.get('session');
  const sessionId = canFollow && isSessionId(session) ? session : null;
  const city = searchParams.get('city');
  const timeZone = city !== null && isCity(city) ? city : null;
  let targetMs = Date.parse(searchParams.get('at'));
  // Somebody may have typed the address with a city alone.
  if (Number.isNaN(targetMs) && timeZone !== null) targetMs = nextNewYear(timeZone, new Date(earliestMs));
  if (targetMs > earliestMs) return { targetMs, timeZone, sessionId };
  return sessionId === null ? null : { targetMs: null, timeZone: null, sessionId };
}
