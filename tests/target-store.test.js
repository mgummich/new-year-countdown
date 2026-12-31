import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createTargetStore } from '../public/js/browser.js';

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
  assert.equal(store.load(), 1234);
  store.save(null);
  assert.equal(store.load(), null);
});

test('ignores damaged values', () => {
  const storage = createFakeStorage();
  storage.setItem('target', 'garbage');
  assert.equal(createTargetStore('target', () => storage).load(), null);
});

test('survives blocked storage', () => {
  const store = createTargetStore('target', () => {
    throw new Error('blocked');
  });
  assert.equal(store.load(), null);
  assert.doesNotThrow(() => store.save(1));
});
