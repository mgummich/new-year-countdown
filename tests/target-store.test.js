import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createTargetStore } from '../public/js/device/browser.js';

function createFakeStorage() {
  const entries = new Map();
  return {
    getItem: (key) => entries.get(key) ?? null,
    setItem: (key, value) => entries.set(key, value),
    removeItem: (key) => entries.delete(key),
  };
}

test('saves, loads and clears the target', () => {
  const storage = createFakeStorage();
  const store = createTargetStore('target', () => storage);
  assert.equal(store.load(), null);
  store.save(1234);
  assert.deepEqual(store.load(), { targetMs: 1234, timeZone: null, sessionId: null });
  store.save(5678, 'Asia/Tokyo', 'session');
  assert.deepEqual(store.load(), { targetMs: 5678, timeZone: 'Asia/Tokyo', sessionId: 'session' });
  store.save(null);
  assert.equal(store.load(), null);
});

test('ignores damaged values', () => {
  const storage = createFakeStorage();
  for (const damaged of ['garbage', '{}', '{"targetMs":"soon"}', 'null', '-5', '8640000000000001']) {
    storage.setItem('target', damaged);
    assert.equal(createTargetStore('target', () => storage).load(), null, damaged);
  }
});

test('still reads the plain number that earlier versions saved', () => {
  const storage = createFakeStorage();
  storage.setItem('target', '1234');
  assert.deepEqual(createTargetStore('target', () => storage).load(), {
    targetMs: 1234,
    timeZone: null,
    sessionId: null,
  });
});

test('survives blocked storage', () => {
  const store = createTargetStore('target', () => {
    throw new Error('blocked');
  });
  assert.equal(store.load(), null);
  assert.doesNotThrow(() => store.save(1));
});
