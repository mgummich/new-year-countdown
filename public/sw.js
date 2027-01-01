/**
 * Offline support. Network first, so that a deployment is visible on the next visit
 * without bumping a version; the cache only answers when the network fails, stalls or reports an error.
 */
const CACHE_PREFIX = 'silvester-countdown-';
const CACHE_NAME = `${CACHE_PREFIX}v1`;
/** The documentation is published below the site, but does not belong in the offline copy. */
const DOCS_PATH = new URL('docs/', self.location).pathname;
/** Live sessions never end and are worthless as a copy. */
const API_PATH = new URL('api/', self.location).pathname;
/** On weak Wi-Fi, a possibly older offline copy beats a page that does not load. */
const NETWORK_TIMEOUT_MS = 3000;
/**
 * Set by a timeout, cleared by the next answer. Meanwhile nothing waits again; otherwise the page,
 * its script and the script's imports would each wait in turn. If the browser stops the worker
 * and this is lost, that only costs one more wait.
 */
let networkStalled = false;
/**
 * Asks the server whether a file has changed. GitHub Pages lets browsers reuse files for 10 minutes,
 * which could mix the new page with old scripts after a deployment.
 */
const REVALIDATE = { cache: 'no-cache' };

/** tests/service-worker.test.js fails if a file is missing here. */
const ASSETS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './css/style.css',
  './fonts/lilita-one-latin-400-normal.woff2',
  './fonts/nunito-latin-600-normal.woff2',
  './icons/icon.svg',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './js/config.js',
  './js/countdown/countdown.js',
  './js/countdown/time.js',
  './js/deployment.js',
  './js/device/animal-voices.js',
  './js/device/browser.js',
  './js/device/firework-sounds.js',
  './js/device/sound.js',
  './js/game/game-scene.js',
  './js/game/game.js',
  './js/game/keys.js',
  './js/game/obstacles.js',
  './js/game/run.js',
  './js/game/runners.js',
  './js/game/start-signal.js',
  './js/interface/city-names/ar.js',
  './js/interface/city-names/bn.js',
  './js/interface/city-names/de.js',
  './js/interface/city-names/el.js',
  './js/interface/city-names/en.js',
  './js/interface/city-names/es.js',
  './js/interface/city-names/fr.js',
  './js/interface/city-names/hi.js',
  './js/interface/city-names/id.js',
  './js/interface/city-names/it.js',
  './js/interface/city-names/ja.js',
  './js/interface/city-names/ko.js',
  './js/interface/city-names/nl.js',
  './js/interface/city-names/pl.js',
  './js/interface/city-names/pt.js',
  './js/interface/city-names/ru.js',
  './js/interface/city-names/sw.js',
  './js/interface/city-names/th.js',
  './js/interface/city-names/tr.js',
  './js/interface/city-names/uk.js',
  './js/interface/city-names/zh.js',
  './js/interface/i18n.js',
  './js/interface/languages/ar.js',
  './js/interface/languages/bn.js',
  './js/interface/languages/de.js',
  './js/interface/languages/el.js',
  './js/interface/languages/en.js',
  './js/interface/languages/es.js',
  './js/interface/languages/fr.js',
  './js/interface/languages/hi.js',
  './js/interface/languages/id.js',
  './js/interface/languages/it.js',
  './js/interface/languages/ja.js',
  './js/interface/languages/ko.js',
  './js/interface/languages/nl.js',
  './js/interface/languages/pl.js',
  './js/interface/languages/pt.js',
  './js/interface/languages/ru.js',
  './js/interface/languages/sw.js',
  './js/interface/languages/th.js',
  './js/interface/languages/tr.js',
  './js/interface/languages/uk.js',
  './js/interface/languages/zh.js',
  './js/interface/own-language.js',
  './js/interface/view.js',
  './js/interface/visitor-language.js',
  './js/main.js',
  './js/scenery/cities.js',
  './js/scenery/designs.js',
  './js/scenery/doodle/creatures.js',
  './js/scenery/doodle/landmarks.js',
  './js/scenery/doodle/pen.js',
  './js/scenery/doodle/props.js',
  './js/scenery/doodle/scenes.js',
  './js/scenery/doodle/vehicles.js',
  './js/scenery/doodle/wildlife.js',
  './js/scenery/fireworks/bursts.js',
  './js/scenery/fireworks/fireworks.js',
  './js/scenery/fireworks/shows.js',
  './js/scenery/landmarks.js',
  './js/scenery/print.js',
  './js/scenery/shapes.js',
  './js/scenery/sky.js',
  './js/scenery/town.js',
  './js/sharing/countdown-link.js',
  './js/sharing/live-session.js',
  './js/sharing/qr-code.js',
];

self.addEventListener('install', (event) => {
  const requests = ASSETS.map((asset) => new Request(asset, REVALIDATE));
  event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(requests)));
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(Promise.all([deleteOldCaches(), deleteOldFiles()]).then(() => self.clients.claim()));
});

self.addEventListener('fetch', (event) => {
  const { origin, pathname } = new URL(event.request.url);
  if (event.request.method !== 'GET' || origin !== self.location.origin) return;
  if (pathname.startsWith(DOCS_PATH) || pathname.startsWith(API_PATH)) return;
  const network = fetch(event.request, REVALIDATE);
  const onAnswer = (response) => {
    networkStalled = false;
    // Keyed by path alone: a copy per query string (?lang=en) would leave outdated ones behind.
    return updateCache(pathname, response);
  };
  // Registered before respondWith, so that the response is copied before the page consumes it.
  event.waitUntil(network.then(onAnswer, () => {}));
  event.respondWith(networkFirst(network, pathname).then(forbidReuse));
});

/** Other projects on the same GitHub Pages origin share this storage: touch only our own caches. */
async function deleteOldCaches() {
  const names = await caches.keys();
  const outdated = names.filter((name) => name.startsWith(CACHE_PREFIX) && name !== CACHE_NAME);
  await Promise.all(outdated.map((name) => caches.delete(name)));
}

/** Files that were moved or removed; changing ASSETS changes this script, which triggers an activation. */
async function deleteOldFiles() {
  const current = new Set(ASSETS.map((asset) => new URL(asset, self.location).href));
  const cache = await caches.open(CACHE_NAME);
  const outdated = (await cache.keys()).filter((request) => !current.has(request.url));
  await Promise.all(outdated.map((request) => cache.delete(request)));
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
  // Not `!response.ok`: redirects of the page itself are not ok either, but must pass.
  if (response && response.status < 400) return response;
  // Without an offline copy, the network decides: it may still answer, or reports its error.
  return (await findCached(cacheKey)) ?? network;
}

/** Chrome keeps scripts in memory as long as their headers allow, even across reloads, without asking this worker. */
function forbidReuse(response) {
  if (response.status === 0) return response; // Redirects are opaque and cannot be copied.
  const { status, statusText } = response;
  const headers = new Headers(response.headers);
  headers.set('Cache-Control', 'no-cache');
  return new Response(response.body, { status, statusText, headers });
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
