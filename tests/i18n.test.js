import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { createTranslator, describeTimeLeft, pickLanguage, translations } from '../public/js/interface/i18n.js';

test('every language has the same keys and placeholders', () => {
  const shape = (messages) =>
    Object.entries(messages)
      .map(([key, text]) => `${key}:${(text.match(/\{\w+\}/g) ?? []).sort()}`)
      .sort();
  for (const messages of Object.values(translations)) {
    assert.deepEqual(shape(messages), shape(translations.de));
  }
});

test('every data-i18n key in the page exists', async () => {
  const html = await readFile(new URL('../public/index.html', import.meta.url), 'utf8');
  for (const [, key] of html.matchAll(/data-i18n="(\w+)"/g)) assert.ok(translations.de[key], key);
});

test('pickLanguage respects the order and falls back to English', () => {
  assert.equal(pickLanguage([null, 'de-AT', 'en']), 'de');
  assert.equal(pickLanguage(['fi', 'pt-BR', 'en-GB']), 'pt');
  assert.equal(pickLanguage(['fi']), 'en');
  assert.equal(pickLanguage(['constructor']), 'en');
  assert.equal(pickLanguage(['pt-BR']), 'pt');
});

test('describeTimeLeft picks fitting units', () => {
  const translate = createTranslator('de');
  assert.equal(describeTimeLeft(50 * 3600, translate), 'Noch 2 Tage 2 Std');
  assert.equal(describeTimeLeft(47 * 3600, translate), 'Noch 47 Std 0 Min');
  assert.equal(describeTimeLeft(3660, translate), 'Noch 1 Std 1 Min');
  assert.equal(describeTimeLeft(3600, translate), 'Noch 1 Std 0 Min');
  assert.equal(describeTimeLeft(61, translate), 'Noch 1 Min 1 Sek');
  assert.equal(describeTimeLeft(42, translate), 'Noch 42 Sekunden');
});

test('the page itself holds the English texts, for search engines and before the script runs', async () => {
  const html = await readFile(new URL('../public/index.html', import.meta.url), 'utf8');
  const elements = [...html.matchAll(/data-i18n="(\w+)"[^>]*>([^<]*)</g)];
  assert.ok(elements.length > 15);
  for (const [, key, text] of elements) {
    const expected = translations.en[key].replace('{seconds}', '15');
    assert.equal(text.replace(/\s+/g, ' ').trim(), expected, key);
  }
});
