import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createLanguageStore } from '../public/js/device/browser.js';

test('remembers the chosen language', () => {
  const entries = new Map();
  const storage = {
    getItem: (key) => entries.get(key) ?? null,
    setItem: (key, value) => entries.set(key, value),
  };
  const store = createLanguageStore('language', () => storage);
  assert.equal(store.load(), null);
  store.save('fr');
  assert.equal(store.load(), 'fr');
});

test('survives blocked storage', () => {
  const store = createLanguageStore('language', () => {
    throw new Error('blocked');
  });
  assert.equal(store.load(), null);
  assert.doesNotThrow(() => store.save('fr'));
});
