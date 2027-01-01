import assert from 'node:assert/strict';
import { once } from 'node:events';
import { connect } from 'node:net';
import { after, before, test } from 'node:test';
import { createIdentity } from '../public/js/sharing/live-session.js';
import { createSessionServer, parseCountdown } from '../server/server.js';

const party = { targetMs: 1_800_000_000_000, timeZone: 'Asia/Tokyo' };
const openStreams = [];
const servers = [];
let site;

async function start(options) {
  const server = createSessionServer(options).listen(0);
  servers.push(server);
  await once(server, 'listening');
  return `http://localhost:${server.address().port}/api/sessions/`;
}

before(async () => {
  site = await start();
});
after(async () => {
  for (const stream of openStreams) await stream.cancel().catch(() => {});
  for (const server of servers) {
    server.close();
    server.closeAllConnections();
  }
});

const publish = ({ id, key }, countdown, { url = site } = {}) =>
  fetch(url + id, {
    method: 'PUT',
    headers: { Authorization: `Bearer ${key}` },
    body: typeof countdown === 'string' ? countdown : JSON.stringify(countdown),
  });

/** Joins as a guest. `next()` resolves to the next text from the server. */
async function join(id, url = site) {
  const response = await fetch(`${url}${id}/events`);
  const reader = response.body.getReader();
  openStreams.push(reader);
  const next = async () => new TextDecoder().decode((await reader.read()).value);
  return { response, next, leave: () => reader.cancel() };
}
const message = (countdown) => `data: ${JSON.stringify(countdown)}\n\n`;

test('guests get the countdown when they join, and every change', { timeout: 5000 }, async () => {
  const host = await createIdentity();
  assert.equal((await publish(host, party)).status, 204);
  const guest = await join(host.id);
  assert.equal(guest.response.headers.get('Content-Type'), 'text/event-stream');
  assert.equal(await guest.next(), message(party));

  const reset = { targetMs: null, timeZone: null };
  await publish(host, reset);
  assert.equal(await guest.next(), message(reset));
});

test('guests who are there before the host wait for the first countdown', { timeout: 5000 }, async () => {
  const host = await createIdentity();
  const guest = await join(host.id);
  assert.equal(guest.response.status, 200);
  await publish(host, party);
  assert.equal(await guest.next(), message(party));
});

test('nobody can take over the session of somebody else', { timeout: 5000 }, async () => {
  const host = await createIdentity();
  const stranger = await createIdentity();
  await publish(host, party);
  for (const key of [stranger.key, host.id, '', 'short']) {
    const response = await publish({ id: host.id, key }, { ...party, timeZone: null });
    assert.equal(response.status, 403, key);
  }
  assert.equal(await (await join(host.id)).next(), message(party));
});

test('sessions do not mix', { timeout: 5000 }, async () => {
  const [host, otherHost] = [await createIdentity(), await createIdentity()];
  const guest = await join(host.id);
  await publish(otherHost, { targetMs: 1, timeZone: null });
  await publish(host, party);
  assert.equal(await guest.next(), message(party));
});

test('invalid requests are refused', async () => {
  const host = await createIdentity();
  assert.equal((await publish(host, 'nonsense')).status, 400);
  assert.equal((await publish(host, 'x'.repeat(5000))).status, 413);
  assert.equal((await fetch(site + host.id)).status, 405);
  assert.equal((await fetch(`${site}short/events`)).status, 404);
  assert.equal((await fetch(new URL('/', site))).status, 404);
});

test('only valid countdowns pass, without anything else', () => {
  const parse = (value) => parseCountdown(JSON.stringify(value));
  assert.deepEqual(parse({ ...party, message: 'hello' }), party);
  const invalid = [null, [], {}, { targetMs: '1', timeZone: null }, { targetMs: -1, timeZone: null }];
  invalid.push({ targetMs: 1e300, timeZone: null }, { ...party, timeZone: '<script>' }, { targetMs: 1 });
  for (const value of invalid) assert.equal(parse(value), null, JSON.stringify(value));
});

test('memory and connections are limited', { timeout: 5000 }, async () => {
  const url = await start({ maxSessions: 1, maxListeners: 1 });
  const [first, second] = [await createIdentity(), await createIdentity()];
  await publish(first, party, { url });
  await publish(second, party, { url });
  const guest = await join(first.id, url);
  assert.equal((await fetch(`${url}${second.id}/events`)).status, 503);

  await publish(first, { ...party, timeZone: null }, { url });
  assert.equal(await guest.next(), message({ ...party, timeZone: null }), 'the older countdown was dropped');
  await guest.leave();
  // The server notices a little later that the guest has left.
  let status;
  do ({ status } = (await join(first.id, url)).response);
  while (status === 503);
  assert.equal(status, 200);
});

test('a guest who does not read is disconnected', { timeout: 60_000 }, async () => {
  const host = await createIdentity();
  const { port, pathname } = new URL(`${site}${host.id}/events`);
  const guest = connect(port, 'localhost');
  guest.write(`GET ${pathname} HTTP/1.1\r\nHost: localhost\r\n\r\n`);
  await once(guest, 'readable'); // Without reading any further.

  // Fills the buffers of the operating system first, which hold up to a few megabytes.
  let isClosed = false;
  guest.on('close', () => {
    isClosed = true;
  });
  guest.on('error', () => {});
  const publishMany = () => Promise.all(Array.from({ length: 100 }, () => publish(host, party)));
  for (let round = 0; round < 200; round += 1) await publishMany();
  guest.resume();
  await new Promise((resolve) => setTimeout(resolve, 500));
  assert.ok(isClosed);
});

test('quiet connections get a sign of life', { timeout: 5000 }, async () => {
  const guest = await join((await createIdentity()).id, await start({ heartbeatMs: 10 }));
  assert.match(await guest.next(), /^:/);
});
