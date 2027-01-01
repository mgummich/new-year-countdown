import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { test } from 'node:test';
import { createQrCode } from '../public/js/sharing/qr-code.js';

const draw = (text) => createQrCode(text).map((row) => row.map((isDark) => (isDark ? '#' : '.')).join(''));
const fingerprint = (text) => {
  const modules = createQrCode(text).map((row) => row.map(Number).join(''));
  return createHash('sha256').update(modules.join('\n')).digest('hex').slice(0, 16);
};

// A real scanner has read these codes. After an intended change, scan the new ones before updating the values.
const scannedCodes = [
  { name: 'a short text', text: 'Prosit', size: 21, modules: 'fffea0ca167c900a' },
  {
    name: 'the longest usual link, with several blocks and a version number',
    text: `https://example.test/?at=2026-12-31T18:30Z&city=America/Argentina/Buenos_Aires&session=${'a'.repeat(43)}`,
    size: 41,
    modules: '1d4f87df554a37d6',
  },
  { name: 'a very long text with umlauts', text: 'ü'.repeat(400), size: 97, modules: 'a7ddc3ae7568c5ab' },
];

for (const { name, text, size, modules } of scannedCodes) {
  test(`QR code of ${name}`, () => {
    assert.equal(createQrCode(text).length, size);
    assert.equal(fingerprint(text), modules);
  });
}

test('QR codes have the three finders that scanners look for', () => {
  const finder = ['#######', '#.....#', '#.###.#', '#.###.#', '#.###.#', '#.....#', '#######'];
  const rows = draw('Prosit');
  const corner = (from, left) =>
    rows
      .slice(from)
      .slice(0, 7)
      .map((row) => row.slice(left).slice(0, 7));
  assert.deepEqual(corner(0, 0), finder);
  assert.deepEqual(corner(0, -7), finder);
  assert.deepEqual(corner(-7, 0), finder);
});

test('QR codes have a limit', () => {
  assert.doesNotThrow(() => createQrCode('x'.repeat(858)));
  assert.throws(() => createQrCode('x'.repeat(859)), RangeError);
});
