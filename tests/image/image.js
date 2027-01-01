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
import { createIdentity } from '../../public/js/sharing/live-session.js';

const root = fileURLToPath(new URL('../../', import.meta.url));
const publicDirectory = path.join(root, 'public');
const SERVICE = 'silvester-countdown';
const SESSION_SERVICE = 'sessions';
const SITE_DIRECTORY = 'srv/countdown/';
/** compose.yaml replaces it, to announce the session server. */
const DEPLOYMENT_FILE = path.join('js', 'deployment.js');

// Port 0 lets Docker choose a free one; the project name keeps a running countdown untouched.
const run = (command, ...args) =>
  execFileSync(command, args, { cwd: root, encoding: 'utf8', env: { ...process.env, PORT: '0' } }).trim();
const compose = (...args) => run('docker', 'compose', '--project-name', 'countdown-image-test', ...args);

let site;
let container;
let sessionContainer;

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
  sessionContainer = compose('ps', '--all', '--quiet', SESSION_SERVICE);
  site = `http://localhost:${compose('port', SERVICE, '8080').split(':').at(-1)}/`;
  await waitUntilReady();
});

after(() => compose('down'));

test('both containers run locked down, and only the site has a public port', () => {
  const containers = JSON.parse(run('docker', 'inspect', container, sessionContainer));
  for (const { Config, HostConfig } of containers) {
    assert.match(Config.User, /^[1-9]\d*$/);
    assert.equal(HostConfig.ReadonlyRootfs, true);
    assert.deepEqual(HostConfig.CapDrop, ['ALL']);
    assert.deepEqual(HostConfig.SecurityOpt, ['no-new-privileges:true']);
  }
  assert.deepEqual(
    containers.map(({ HostConfig }) => Object.keys(HostConfig.PortBindings)),
    [['8080/tcp'], []],
  );
});

test('the image contains the site and nginx, but no shell or package manager', async () => {
  const files = run('sh', '-c', `docker export ${container} | tar -t`).split('\n');
  const inDirectory = (pattern) => files.filter((file) => pattern.test(file) && !file.endsWith('/'));
  // The other two belong to the C library. Anything new here deserves a look.
  assert.deepEqual(inDirectory(/(^|\/)s?bin\//).sort(), ['usr/bin/ld.so', 'usr/bin/ldconfig', 'usr/bin/nginx']);
  const site = inDirectory(new RegExp(`^${SITE_DIRECTORY}`)).map((file) => file.slice(SITE_DIRECTORY.length));
  assert.deepEqual(site.sort(), (await findPublicFiles()).sort());
});

test('the session server has no shell or package manager', () => {
  const files = run('sh', '-c', `docker export ${sessionContainer} | tar -t`).split('\n');
  assert.deepEqual(
    files.filter((file) => /(^|\/)s?bin\/(ba|da|a)?sh$|(^|\/)(apk|busybox|npm)$/.test(file)),
    [],
  );
});

test('every file of the site is served unchanged', async () => {
  for (const file of await findPublicFiles()) {
    const response = await fetch(new URL(file, site));
    assert.equal(response.status, 200, file);
    const source =
      file === DEPLOYMENT_FILE ? path.join(root, 'docker/deployment.js') : path.join(publicDirectory, file);
    assert.deepEqual(Buffer.from(await response.arrayBuffer()), await readFile(source), file);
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

test('a live session passes through nginx without delay', { timeout: 10_000 }, async () => {
  const { id, key } = await createIdentity();
  const session = new URL(`api/sessions/${id}`, site);
  const events = await fetch(`${session}/events`);
  assert.equal(events.headers.get('Content-Type'), 'text/event-stream');
  assert.equal(events.headers.get('X-Content-Type-Options'), 'nosniff');

  const countdown = { targetMs: 1_800_000_000_000, timeZone: null };
  const publish = (authorization) =>
    fetch(session, { method: 'PUT', headers: { Authorization: authorization }, body: JSON.stringify(countdown) });
  assert.equal((await publish(`Bearer ${id}`)).status, 403);
  assert.equal((await publish(`Bearer ${key}`)).status, 204);

  const reader = events.body.getReader();
  const { value } = await reader.read();
  assert.equal(new TextDecoder().decode(value), `data: ${JSON.stringify(countdown)}\n\n`);
  await reader.cancel();
});

test('the site works without the session server', { timeout: 30_000 }, async () => {
  compose('stop', SESSION_SERVICE);
  compose('restart', SERVICE);
  site = `http://localhost:${compose('port', SERVICE, '8080').split(':').at(-1)}/`;
  await waitUntilReady();
  assert.equal((await fetch(site)).status, 200);
  assert.ok((await fetch(new URL(`api/sessions/${'a'.repeat(43)}/events`, site))).status >= 500);
});

test('visits leave no trace in the log', async () => {
  await fetch(new URL('missing?private', site));
  assert.equal(compose('logs', '--no-log-prefix'), '');
});
