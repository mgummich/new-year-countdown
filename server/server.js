/**
 * Live sessions over HTTP:
 *   PUT /api/sessions/<id>         the host publishes a countdown, with the key as bearer token
 *   GET /api/sessions/<id>/events  guests receive it and every change, as server-sent events
 * Nothing is logged, and nothing but the countdown is stored.
 */
import { createHash } from 'node:crypto';
import { createServer } from 'node:http';
import { SessionStore } from './session-store.js';

const ROUTE = /^\/api\/sessions\/([\w-]{43})(\/events)?$/;
const MAX_BODY_BYTES = 1000;
/** Far more than a guest with a working connection ever has waiting. */
const MAX_PENDING_BYTES = 16_000;
const LATEST_DATE_MS = 8.64e15;

/** The id of a session is the hash of its key. So only the host can write, although every guest knows the id. */
function isHost(request, id) {
  const key = request.headers.authorization?.match(/^Bearer ([\w-]{43})$/)?.[1];
  return key !== undefined && createHash('sha256').update(key).digest('base64url') === id;
}

/**
 * Reads to the end even if the body is too long, but keeps nothing more of it: hanging up on a busy sender
 * would lose the answer. Node.js ends requests that take longer than 5 minutes.
 * @returns {Promise<string|null>} null if it is too long
 */
async function readBody(request) {
  const chunks = [];
  let length = 0;
  for await (const chunk of request) {
    length += chunk.length;
    if (length <= MAX_BODY_BYTES) chunks.push(chunk);
  }
  return length > MAX_BODY_BYTES ? null : Buffer.concat(chunks).toString();
}

/** @returns {{targetMs: number|null, timeZone: string|null}|null} only the known fields, or null if they are invalid */
export function parseCountdown(json) {
  try {
    const { targetMs, timeZone } = JSON.parse(json);
    const isTarget = targetMs === null || (Number.isInteger(targetMs) && targetMs > 0 && targetMs <= LATEST_DATE_MS);
    const isTimeZone = timeZone === null || (typeof timeZone === 'string' && /^[\w/+-]{1,50}$/.test(timeZone));
    return isTarget && isTimeZone ? { targetMs, timeZone } : null;
  } catch {
    return null;
  }
}

/** Disconnects guests who do not read: messages for them would fill the memory. Browsers reconnect by themselves. */
export function writeToGuest(response, text) {
  if (response.writableLength > MAX_PENDING_BYTES) response.destroy();
  else response.write(text);
}

/**
 * @param {object} [options]
 * @param {number} [options.maxSessions] the one updated longest ago makes room for a new one
 * @param {number} [options.maxListeners] further guests see the countdown of their link, without changes
 * @param {number} [options.heartbeatMs] keeps proxies from closing quiet connections
 */
export function createSessionServer({ maxSessions = 10_000, maxListeners = 1000, heartbeatMs = 25_000 } = {}) {
  const store = new SessionStore({ maxSessions, maxListeners });

  async function publish(request, response, id) {
    if (!isHost(request, id)) return response.writeHead(403).end();
    const body = await readBody(request);
    if (body === null) return response.writeHead(413).end();
    const countdown = parseCountdown(body);
    if (countdown === null) return response.writeHead(400).end();
    store.update(id, countdown);
    response.writeHead(204).end();
  }

  function streamTo(response, id) {
    response.setHeader('Content-Type', 'text/event-stream');
    const send = (countdown) => writeToGuest(response, `data: ${JSON.stringify(countdown)}\n\n`);
    const stopListening = store.listen(id, send);
    if (stopListening === null) return response.writeHead(503).end();
    response.flushHeaders(); // Tells the guest that the connection stands, even without a countdown yet.
    const heartbeat = setInterval(() => writeToGuest(response, ':\n\n'), heartbeatMs);
    response.on('close', () => {
      clearInterval(heartbeat);
      stopListening();
    });
  }

  return createServer(async (request, response) => {
    const [, id, events] = request.url.match(ROUTE) ?? [];
    const allowed = events ? 'GET' : 'PUT';
    try {
      if (id === undefined) response.writeHead(404).end();
      else if (request.method !== allowed) response.writeHead(405, { Allow: allowed }).end();
      else if (events) streamTo(response, id);
      else await publish(request, response, id);
    } catch {
      response.destroy(); // The connection broke while the body arrived.
    }
  });
}
