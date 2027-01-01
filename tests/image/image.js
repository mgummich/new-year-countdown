/**
 * Tests the built image the way compose.yaml runs it. Needs Docker, so it is not named *.test.js:
 * `npm test` leaves it out, `npm run test:image` runs it.
 */
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { after, before, test } from 'node:test';
import { setTimeout as sleep } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../../', import.meta.url));
const publicDirectory = path.join(root, 'public');
const SERVICE = 'silvester-countdown';
const SITE_DIRECTORY = 'srv/countdown/';

// Port 0 lets Docker choose a free one; the project name keeps a running countdown untouched.
const run = (command, ...args) =>
  execFileSync(command, args, { cwd: root, encoding: 'utf8', env: { ...process.env, PORT: '0' } }).trim();
const compose = (...args) => run('docker', 'compose', '--project-name', 'countdown-image-test', ...args);

let site;
let container;

async function findPublicFiles() {
  const entries = await readdir(publicDirectory, { recursive: true, withFileTypes: true });
  return entries
    .filter((entry) => entry.isFile() && entry.name !== '.DS_Store')
    .map((entry) => path.relative(publicDirectory, path.join(entry.parentPath, entry.name)));
}

async function waitUntilReady() {
  for (let attempt = 0; attempt < 50; attempt++) {
    try {
      await fetch(site);
      return;
    } catch {
      await sleep(100);
    }
  }
  throw new Error(`The container does not answer:\n${compose('logs')}`);
}

before(async () => {
  compose('up', '--detach', '--no-build');
  container = compose('ps', '--all', '--quiet', SERVICE);
  site = `http://localhost:${compose('port', SERVICE, '8080').split(':').at(-1)}/`;
  await waitUntilReady();
});

after(() => compose('down'));

test('the container runs locked down', () => {
  const [{ Config, HostConfig }] = JSON.parse(run('docker', 'inspect', container));
  assert.match(Config.User, /^[1-9]\d*$/);
  assert.equal(HostConfig.ReadonlyRootfs, true);
  assert.deepEqual(HostConfig.CapDrop, ['ALL']);
  assert.deepEqual(HostConfig.SecurityOpt, ['no-new-privileges:true']);
});

test('the image contains the site and nginx, but no shell or package manager', async () => {
  const files = run('sh', '-c', `docker export ${container} | tar -t`).split('\n');
  const inDirectory = (pattern) => files.filter((file) => pattern.test(file) && !file.endsWith('/'));
  // The other two belong to the C library. Anything new here deserves a look.
  assert.deepEqual(inDirectory(/(^|\/)s?bin\//).sort(), ['usr/bin/ld.so', 'usr/bin/ldconfig', 'usr/bin/nginx']);
  const site = inDirectory(new RegExp(`^${SITE_DIRECTORY}`)).map((file) => file.slice(SITE_DIRECTORY.length));
  assert.deepEqual(site.sort(), (await findPublicFiles()).sort());
});

test('every file of the site is served unchanged', async () => {
  for (const file of await findPublicFiles()) {
    const response = await fetch(new URL(file, site));
    assert.equal(response.status, 200, file);
    assert.deepEqual(Buffer.from(await response.arrayBuffer()), await readFile(path.join(publicDirectory, file)), file);
  }
});

test('pages and errors carry the security headers and hide the version', async () => {
  for (const url of ['./', 'sw.js', 'manifest.webmanifest', 'missing']) {
    const { headers } = await fetch(new URL(url, site));
    assert.equal(headers.get('Server'), 'nginx', url);
    assert.equal(headers.get('Cache-Control'), 'no-cache', url);
    assert.equal(headers.get('X-Content-Type-Options'), 'nosniff', url);
    assert.equal(headers.get('Referrer-Policy'), 'no-referrer', url);
    assert.equal(headers.get('Content-Security-Policy'), "frame-ancestors 'none'", url);
    assert.equal(headers.get('Permissions-Policy'), 'camera=(), microphone=(), geolocation=()', url);
  }
});

test('files have the types that browsers insist on', async () => {
  const types = {
    './': 'text/html',
    'js/main.js': 'application/javascript',
    'css/style.css': 'text/css',
    'manifest.webmanifest': 'application/manifest+json',
    'icons/icon.svg': 'image/svg+xml',
  };
  for (const [url, type] of Object.entries(types)) {
    assert.equal((await fetch(new URL(url, site))).headers.get('Content-Type'), type, url);
  }
});

test('unchanged files are answered with 304', async () => {
  const etag = (await fetch(site)).headers.get('ETag');
  assert.equal((await fetch(site, { headers: { 'If-None-Match': etag } })).status, 304);
});

test('uploads are refused', async () => {
  assert.equal((await fetch(site, { method: 'POST', body: 'small' })).status, 405);
  assert.equal((await fetch(site, { method: 'POST', body: 'x'.repeat(10_000) })).status, 413);
});

test('visits leave no trace in the log', async () => {
  await fetch(new URL('missing?private', site));
  assert.equal(compose('logs', '--no-log-prefix'), '');
});
