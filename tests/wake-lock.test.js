import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createScreenWakeLock } from '../public/js/device/browser.js';

test('overlapping requests leave no screen lock behind', async (t) => {
  const locks = [];
  const request = async () => {
    const lock = {
      released: false,
      async release() {
        this.released = true;
      },
    };
    locks.push(lock);
    return lock;
  };
  const originals = ['document', 'navigator'].map((name) => [name, Object.getOwnPropertyDescriptor(globalThis, name)]);
  t.after(() => {
    for (const [name, descriptor] of originals) {
      if (descriptor) Object.defineProperty(globalThis, name, descriptor);
      else delete globalThis[name];
    }
  });
  const define = (name, value) => Object.defineProperty(globalThis, name, { value, configurable: true });
  define('document', { hidden: false, addEventListener() {} });
  define('navigator', { wakeLock: { request } });

  const wakeLock = createScreenWakeLock();
  await Promise.all([wakeLock.enable(), wakeLock.enable()]);
  assert.deepEqual(
    locks.map((lock) => lock.released),
    [false, true],
  );
  wakeLock.disable();
  assert.ok(locks.every((lock) => lock.released));
});
