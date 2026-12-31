/**
 * Offline support. Network first, so that a deployment is visible on the next visit
 * without bumping a version; the cache only answers when the network fails or stalls.
 */
const CACHE_PREFIX = 'silvester-countdown-';
const CACHE_NAME = `${CACHE_PREFIX}v1`;
/** The documentation is published below the site, but does not belong into the offline copy. */
const DOCS_PATH = new URL('docs/', self.location).pathname;
/** On weak Wi-Fi, a possibly older offline copy beats a page that does not load. */
const NETWORK_TIMEOUT_MS = 3000;
/**
 * Set by a timeout, cleared by the next answer. Meanwhile nothing waits again; otherwise the page,
 * its script and the script's imports would each wait in turn. If the browser stops the worker
 * and this is lost, that only costs one more wait.
 */
let networkStalled = false;

/** tests/service-worker.test.js fails if a file is missing here. */
const ASSETS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './css/style.css',
  './fonts/lilita-one-latin-400-normal.woff2',
  './fonts/nunito-latin-600-normal.woff2',
  './fonts/nunito-latin-800-normal.woff2',
  './icons/icon.svg',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './js/config.js',
  './js/countdown/countdown.js',
  './js/countdown/time.js',
  './js/device/browser.js',
  './js/device/sound.js',
  './js/interface/i18n.js',
  './js/interface/view.js',
  './js/main.js',
  './js/scenery/cities.js',
  './js/scenery/landmarks.js',
  './js/scenery/sky.js',
  './js/scenery/town.js',
];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS)));
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(deleteOldCaches().then(() => self.clients.claim()));
});

self.addEventListener('fetch', (event) => {
  const { origin, pathname } = new URL(event.request.url);
  if (event.request.method !== 'GET' || origin !== self.location.origin) return;
  if (pathname.startsWith(DOCS_PATH)) return;
  const network = fetch(event.request);
  const onAnswer = (response) => {
    networkStalled = false;
    // Keyed by path alone: a copy per query string (?lang=en) would leave outdated ones behind.
    return updateCache(pathname, response);
  };
  // Registered before respondWith, so that the response is copied before the page consumes it.
  event.waitUntil(network.then(onAnswer, () => {}));
  event.respondWith(networkFirst(network, pathname));
});

/** Other projects on the same GitHub Pages origin share this storage: touch only our own caches. */
async function deleteOldCaches() {
  const names = await caches.keys();
  const outdated = names.filter((name) => name.startsWith(CACHE_PREFIX) && name !== CACHE_NAME);
  await Promise.all(outdated.map((name) => caches.delete(name)));
}

async function networkFirst(network, cacheKey) {
  const timeout = new Promise((resolve) => setTimeout(resolve, networkStalled ? 0 : NETWORK_TIMEOUT_MS));
  let response;
  try {
    response = await Promise.race([network, timeout]);
    if (!response) networkStalled = true;
  } catch {
    // Offline. If there is no copy either, returning `network` below reports the error.
  }
  // Without an offline copy, the network decides: it may still answer, or reports its error.
  return response ?? (await findCached(cacheKey)) ?? network;
}

async function findCached(cacheKey) {
  try {
    const cache = await caches.open(CACHE_NAME);
    return await cache.match(cacheKey);
  } catch (error) {
    console.warn('Offline copy not readable:', error);
  }
}

/** Runs beside the response: a full or blocked cache must not break or delay an online visit. */
async function updateCache(cacheKey, response) {
  if (!response.ok) return;
  const copy = response.clone();
  try {
    const cache = await caches.open(CACHE_NAME);
    await cache.put(cacheKey, copy);
  } catch (error) {
    console.warn('Offline copy not updated:', error);
  }
}
