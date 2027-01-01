import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';

const html = await readFile(new URL('../public/index.html', import.meta.url), 'utf8');
const contentOf = (name) => html.match(new RegExp(`<meta (?:name|property)="${name}" content="([^"]*)"`))?.[1];

test('the preview of shared links says the same as the page', () => {
  assert.equal(contentOf('og:title'), html.match(/<title>(.*)<\/title>/)[1]);
  assert.equal(contentOf('og:description'), contentOf('description'));
});

test('the picture of the preview has a full address and the stated size', async () => {
  const { protocol, pathname } = new URL(contentOf('og:image'));
  assert.equal(protocol, 'https:');
  // The documentation is published below the site at docs/.
  const picture = await readFile(new URL(`..${pathname.slice(pathname.indexOf('/docs/'))}`, import.meta.url));
  // A PNG file starts with a signature and a header, which holds the size at bytes 16 to 23.
  assert.equal(picture.readUInt32BE(16), Number(contentOf('og:image:width')));
  assert.equal(picture.readUInt32BE(20), Number(contentOf('og:image:height')));
});
