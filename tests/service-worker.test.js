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
    this.installed = urls;
  }
  async put(request, response) {
    this.entries.set(this.#key(request), response);
  }
  async keys() {
    return [...this.entries.keys()].map((url) => new Request(url));
  }
  async delete(request) {
    return this.entries.delete(this.#key(request));
  }
  async match(request, { ignoreSearch = false } = {}) {
    const normalize = (url) => (ignoreSearch ? url.split('?')[0] : url);
    const wanted = normalize(this.#key(request));
    return [...this.entries].find(([url]) => normalize(url) === wanted)?.[1].clone();
  }
}

/** Node.js resolves no relative URLs; in a worker they are relative to the script. */
class WorkerRequest extends Request {
  constructor(url, options) {
    super(new URL(url, SITE), options);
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
    Request: WorkerRequest,
    Response,
    Headers,
    fetch: (request, options) => network.fetch(request, options),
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
  return { stores, caches, network, warnings, dispatch, backgroundWork, get, goOffline, stallNetwork, runTimers };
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

test('live sessions are left to the browser', async () => {
  const worker = await loadServiceWorker();
  assert.equal(await worker.get('api/sessions/abc/events'), undefined);
});

test('a server error is answered from the offline copy and not stored', async () => {
  const worker = await loadServiceWorker();
  await worker.dispatch('install');
  worker.network.fetch = async () => new Response('broken', { status: 500 });
  assert.equal(await (await worker.get('js/main.js')).text(), 'installed');
  await worker.backgroundWork();
  assert.equal(await (await worker.get('js/main.js')).text(), 'installed');
});

test('a server error without an offline copy reaches the page', async () => {
  const worker = await loadServiceWorker();
  worker.network.fetch = async () => new Response('missing', { status: 404 });
  assert.equal((await worker.get('missing.js')).status, 404);
});

test('files are revalidated, so that versions do not mix after a deployment', async () => {
  const worker = await loadServiceWorker();
  await worker.dispatch('install');
  const [cache] = worker.stores.values();
  assert.ok(cache.installed.every((request) => request.cache === 'no-cache'));

  const cacheModes = [];
  worker.network.fetch = async (_, options) => {
    cacheModes.push(options?.cache);
    return new Response('fresh');
  };
  await worker.get('js/main.js');
  assert.deepEqual(cacheModes, ['no-cache']);
});

test('the page may not reuse a file without asking the worker again', async () => {
  const worker = await loadServiceWorker();
  worker.network.fetch = async () =>
    new Response('fresh', { headers: { 'Cache-Control': 'max-age=600', 'Content-Type': 'text/javascript' } });
  const online = await worker.get('js/main.js');
  await worker.backgroundWork();
  worker.goOffline();
  const offline = await worker.get('js/main.js');
  for (const response of [online, offline]) {
    assert.equal(response.headers.get('Cache-Control'), 'no-cache');
    assert.equal(response.headers.get('Content-Type'), 'text/javascript');
    assert.equal(await response.text(), 'fresh');
  }
});

test('redirects pass unchanged', async () => {
  const worker = await loadServiceWorker();
  const redirect = Response.error(); // Like a redirect of the page itself, it has status 0 and cannot be copied.
  worker.network.fetch = async () => redirect;
  assert.equal(await worker.get('./'), redirect);
});

test('activation removes files that no longer belong to the site', async () => {
  const worker = await loadServiceWorker();
  await worker.dispatch('install');
  const [cache] = worker.stores.values();
  const installed = [...cache.entries.keys()];
  await cache.put('js/moved.js', new Response('old'));
  await worker.dispatch('activate');
  assert.deepEqual([...cache.entries.keys()], installed);
});
