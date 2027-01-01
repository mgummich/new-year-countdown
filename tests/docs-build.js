/**
 * Tests the built documentation. Needs a build, so it is not named *.test.js:
 * `npm test` leaves it out, `just docs-check` and CI run it after building.
 */
import assert from 'node:assert/strict';
import { readdir } from 'node:fs/promises';
import path from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
// The same variable and default as in mkdocs.yml.
const externalDirectory = path.join(root, process.env.SITE_DIR ?? 'site', 'assets/external');

/** More files would publish code of others, such as advertisers; without Mermaid, visitors would load it from a CDN. */
test('the documentation contains Mermaid and no other external file', async () => {
  const entries = await readdir(externalDirectory, { recursive: true, withFileTypes: true });
  const files = entries
    .filter((entry) => entry.isFile())
    .map((entry) => path.relative(externalDirectory, path.join(entry.parentPath, entry.name)));
  assert.equal(files.length, 1, `Expected only Mermaid, found:\n${files.join('\n')}`);
  assert.match(files[0], /^unpkg\.com\/mermaid@[\d.]+\/dist\/mermaid\.min\.js$/);
});
