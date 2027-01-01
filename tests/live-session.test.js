import assert from 'node:assert/strict';
import { setImmediate as settle } from 'node:timers/promises';
import { test } from 'node:test';
import { LiveSession } from '../public/js/sharing/live-session.js';

const RETRY_DELAY_MS = 5000;
const party = { targetMs: 1_800_000_000_000, timeZone: null };
const reset = { targetMs: null, timeZone: null };

/** A host whose requests are answered by `answer(attempt, init)`. Returns what it sent so far. */
async function hostWith(t, answer) {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  t.mock.method(console, 'warn', () => {});
  const sent = [];
  t.mock.method(globalThis, 'fetch', async (_url, init) => {
    sent.push(JSON.parse(init.body));
    return answer(sent.length, init);
  });
  const session = new LiveSession({
    isAvailable: true,
    store: { load: () => null, save() {} },
    onChange() {},
  });
  await session.prepare();
  session.host();
  return { session, sent };
}

/** Lets the pause after a failure pass. */
async function waitForRetry(t) {
  await settle();
  t.mock.timers.tick(RETRY_DELAY_MS);
  await settle();
}

for (const status of [429, 500, 503]) {
  test(`a change is sent again after status ${status}`, async (t) => {
    const { session, sent } = await hostWith(
      t,
      (attempt) => new Response(null, { status: attempt === 1 ? status : 204 }),
    );
    session.publish(reset);
    await waitForRetry(t);
    assert.deepEqual(sent, [reset, reset]);
    await waitForRetry(t);
    assert.equal(sent.length, 2, 'not again after it has arrived');
  });
}

test('a change that the server refuses is not sent again', async (t) => {
  const { session, sent } = await hostWith(t, () => new Response(null, { status: 403 }));
  session.publish(party);
  await waitForRetry(t);
  assert.deepEqual(sent, [party]);
});

test('after a failure only the latest change is sent', async (t) => {
  const { session, sent } = await hostWith(t, (attempt) => {
    if (attempt === 1) throw new TypeError('offline');
    return new Response(null, { status: 204 });
  });
  session.publish(party);
  session.publish({ ...party, timeZone: 'Asia/Tokyo' });
  session.publish(reset);
  await waitForRetry(t);
  assert.deepEqual(sent, [party, reset]);
});

test('a request without an answer does not hold up later changes', async (t) => {
  const timeout = new AbortController();
  t.mock.method(AbortSignal, 'timeout', () => timeout.signal);
  const { session, sent } = await hostWith(t, (attempt, { signal }) => {
    if (attempt > 1) return new Response(null, { status: 204 });
    return new Promise((_, reject) => signal?.addEventListener('abort', () => reject(signal.reason)));
  });
  session.publish(party);
  session.publish(reset);
  await settle();
  timeout.abort();
  await waitForRetry(t);
  assert.deepEqual(sent, [party, reset]);
});
