import assert from 'node:assert/strict';
import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const publicDirectory = fileURLToPath(new URL('../public/', import.meta.url));

test('the offline cache lists every file of the site', async () => {
  const entries = await readdir(publicDirectory, { recursive: true, withFileTypes: true });
  const files = entries
    .filter((entry) => entry.isFile() && !entry.name.startsWith('.'))
    .map((entry) => path.relative(publicDirectory, path.join(entry.parentPath, entry.name)))
    .map((file) => file.split(path.sep).join('/'))
    .filter((file) => file !== 'sw.js' && !file.endsWith('.txt'));

  const source = await readFile(path.join(publicDirectory, 'sw.js'), 'utf8');
  const cached = [...source.matchAll(/'\.\/([^']+)'/g)].map((match) => match[1]);
  assert.deepEqual(cached.sort(), files.sort());
});

const SITE = 'https://example.test/app/';

/** Minimal Cache: insertion order matters, because `match` returns the oldest matching entry. */
class FakeCache {
  entries = new Map();
  #key = (request) => new URL(request.url ?? request, SITE).href;

  async addAll(urls) {
    for (const url of urls) await this.put(url, new Response('installed'));
  }
  async put(request, response) {
    this.entries.set(this.#key(request), response);
  }
  async match(request, { ignoreSearch = false } = {}) {
    const normalize = (url) => (ignoreSearch ? url.split('?')[0] : url);
    const wanted = normalize(this.#key(request));
    return [...this.entries].find(([url]) => normalize(url) === wanted)?.[1].clone();
  }
}

/** Runs the real sw.js against fake browser globals. */
async function loadServiceWorker({ cacheNames = [] } = {}) {
  const stores = new Map(cacheNames.map((name) => [name, new FakeCache()]));
  const listeners = {};
  const network = { fetch: async () => new Response('fresh') };
  const caches = {
    keys: async () => [...stores.keys()],
    delete: async (name) => stores.delete(name),
    async open(name) {
      if (!stores.has(name)) stores.set(name, new FakeCache());
      return stores.get(name);
    },
  };
  const self = {
    location: new URL('sw.js', SITE),
    addEventListener: (type, listener) => (listeners[type] = listener),
    skipWaiting() {},
    clients: { claim() {} },
  };
  const warnings = [];
  const console = { warn: (...details) => warnings.push(details) };
  const source = await readFile(path.join(publicDirectory, 'sw.js'), 'utf8');
  const timers = [];
  vm.runInNewContext(source, {
    self,
    caches,
    URL,
    console,
    fetch: (request) => network.fetch(request),
    setTimeout: (callback, delay) => timers.push({ callback, delay }),
  });

  const pending = [];
  const backgroundWork = () => Promise.all(pending);

  /** Resolves to the response, or to undefined if the worker leaves the request to the browser. */
  async function dispatch(type, request) {
    let response;
    listeners[type]({
      request,
      waitUntil: (promise) => pending.push(promise),
      respondWith: (promise) => (response = promise),
    });
    if (type !== 'fetch') await backgroundWork();
    return response;
  }
  const get = (url) => dispatch('fetch', new Request(new URL(url, SITE)));
  const goOffline = () => {
    network.fetch = async () => {
      throw new TypeError('offline');
    };
  };
  /** Requests hang until the returned function delivers the response. */
  const stallNetwork = () => {
    const { promise, resolve } = Promise.withResolvers();
    network.fetch = () => promise;
    return () => resolve(new Response('late'));
  };
  /** Fires all timers and returns their delays. */
  const runTimers = () =>
    timers.splice(0).map(({ callback, delay }) => {
      callback();
      return delay;
    });
  return { stores, caches, warnings, dispatch, backgroundWork, get, goOffline, stallNetwork, runTimers };
}

test('offline, installed files are served and unknown ones fail', async () => {
  const worker = await loadServiceWorker();
  await worker.dispatch('install');
  worker.goOffline();
  assert.equal(await (await worker.get('js/main.js')).text(), 'installed');
  await assert.rejects(worker.get('missing.js'), /offline/);
});

test('offline, the page last seen online is served whatever its query string', async () => {
  const worker = await loadServiceWorker();
  await worker.dispatch('install');
  await worker.get('./?lang=en');
  await worker.backgroundWork();
  worker.goOffline();
  assert.equal(await (await worker.get('./?lang=en')).text(), 'fresh');
  assert.equal(await (await worker.get('./')).text(), 'fresh');
});

test('a full or blocked cache does not break online visits', async () => {
  const worker = await loadServiceWorker();
  worker.caches.open = async () => {
    throw new Error('quota exceeded');
  };
  assert.equal(await (await worker.get('js/main.js')).text(), 'fresh');
  await worker.backgroundWork();
  assert.equal(worker.warnings.length, 1);
});

test('on a stalled network the offline copy is served and still updated later', { timeout: 1000 }, async () => {
  const worker = await loadServiceWorker();
  await worker.dispatch('install');
  const deliver = worker.stallNetwork();
  const response = worker.get('js/main.js');
  worker.runTimers();
  assert.equal(await (await response).text(), 'installed');

  deliver();
  await worker.backgroundWork();
  worker.goOffline();
  assert.equal(await (await worker.get('js/main.js')).text(), 'late');
});

test('only the first request waits for a stalled network, until it answers again', { timeout: 1000 }, async () => {
  const worker = await loadServiceWorker();
  await worker.dispatch('install');
  const deliver = worker.stallNetwork();
  const delays = [];
  for (const file of ['./', 'js/main.js']) {
    const response = worker.get(file);
    delays.push(...worker.runTimers());
    await response;
  }
  deliver();
  await worker.backgroundWork();
  await worker.get('./');
  delays.push(...worker.runTimers());
  assert.deepEqual(delays, [3000, 0, 3000]);
});

test('on a stalled network, files without an offline copy keep waiting', { timeout: 1000 }, async () => {
  const worker = await loadServiceWorker();
  const deliver = worker.stallNetwork();
  const response = worker.get('js/main.js');
  worker.runTimers();
  deliver();
  assert.equal(await (await response).text(), 'late');
});

test('foreign and non-GET requests are left to the browser', async () => {
  const worker = await loadServiceWorker();
  assert.equal(await worker.get('https://other.test/'), undefined);
  assert.equal(await worker.dispatch('fetch', new Request(SITE, { method: 'POST' })), undefined);
});

test('activation deletes only outdated caches of this app', async () => {
  const worker = await loadServiceWorker({
    cacheNames: ['silvester-countdown-v0', 'silvester-countdown-v1', 'other-project'],
  });
  await worker.dispatch('activate');
  assert.deepEqual([...worker.stores.keys()], ['silvester-countdown-v1', 'other-project']);
});

test('the documentation below the site is left to the browser', async () => {
  const worker = await loadServiceWorker();
  assert.equal(await worker.get('docs/guides/hosting/'), undefined);
});
