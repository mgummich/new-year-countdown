import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';

const site = new URL('../public/', import.meta.url);

/** Adds the addresses of all modules that `url` imports statically, directly or not. */
async function collectImports(url, found) {
  const source = await readFile(url, 'utf8');
  for (const [, specifier] of source.matchAll(/^(?:import|\}) .*?from '(\.[^']+)';/gm)) {
    const imported = new URL(specifier, url);
    if (found.has(imported.href)) continue;
    found.add(imported.href);
    await collectImports(imported, found);
  }
  return found;
}

test('the page preloads exactly the modules that its scripts import', async () => {
  const page = await readFile(new URL('index.html', site), 'utf8');
  const addresses = (pattern) => [...page.matchAll(pattern)].map(([, address]) => new URL(address, site).href);
  const scripts = addresses(/<script type="module" src="([^"]+)"/g);
  const preloaded = addresses(/<link rel="modulepreload" href="([^"]+)"/g);

  const needed = new Set();
  for (const script of scripts) await collectImports(new URL(script), needed);
  for (const script of scripts) needed.delete(script);
  assert.ok(needed.size > 0);
  assert.deepEqual(preloaded.sort(), [...needed].sort());
});
