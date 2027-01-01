import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));

async function findMarkdownFiles() {
  const inRoot = await readdir(root);
  const nested = await Promise.all(
    ['.github', 'docs'].map(async (directory) =>
      (await readdir(path.join(root, directory), { recursive: true })).map((file) => path.join(directory, file)),
    ),
  );
  return [...inRoot, ...nested.flat()].filter((file) => file.endsWith('.md'));
}

/** GitHub's heading anchors: lower case, no punctuation, hyphens for spaces. */
const toAnchor = (heading) =>
  heading
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s_-]/gu, '')
    .replaceAll(' ', '-');

test('local links and images in the documentation exist', async () => {
  for (const file of await findMarkdownFiles()) {
    const markdown = (await readFile(path.join(root, file), 'utf8')).replace(/^\s*```.*?^\s*```/gms, '');
    const anchors = [...markdown.matchAll(/^#+ (.+)$/gm)].map((match) => toAnchor(match[1]));
    const links = [...markdown.matchAll(/\]\(([^)\s]+)\)|(?:src|srcset|href)="([^"]+)"/g)];
    for (const target of links.map((match) => match[1] ?? match[2])) {
      if (/^[a-z]+:/.test(target)) continue;
      if (target.startsWith('#')) assert.ok(anchors.includes(target.slice(1)), `${file}: ${target}`);
      else assert.ok(existsSync(path.join(root, path.dirname(file), target.split('#')[0])), `${file}: ${target}`);
    }
  }
});

test('the architecture page describes every module', async () => {
  const page = await readFile(path.join(root, 'docs/explanation/architecture.md'), 'utf8');
  const table = page.split('\n').filter((line) => line.startsWith('| `'));
  const documented = table.flatMap((line) => line.split('|')[1].match(/[\w/-]+\.js/g));
  const files = await readdir(path.join(root, 'public/js'), { recursive: true });
  const modules = files
    .filter((file) => file.endsWith('.js') && !/languages|city-names/.test(file))
    .map((file) => file.split(path.sep).join('/'));
  assert.deepEqual(documented.sort(), modules.sort());
});

test('llms.txt links only to files of this repository that exist', async () => {
  const index = await readFile(path.join(root, 'docs/llms.txt'), 'utf8');
  const base = 'https://raw.githubusercontent.com/mgummich/new-year-countdown/main/';
  const links = [...index.matchAll(/\]\(([^)\s]+)\)/g)].map((match) => match[1]);
  assert.ok(links.length > 0);
  for (const link of links) {
    assert.ok(link.startsWith(base), link);
    assert.ok(existsSync(path.join(root, link.slice(base.length))), link);
  }
});
