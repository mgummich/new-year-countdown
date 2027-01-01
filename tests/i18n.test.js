import assert from 'node:assert/strict';
import { readdir, readFile } from 'node:fs/promises';
import { test } from 'node:test';
import {
  builtInTexts,
  createTranslator,
  describeTimeLeft,
  formatTimeOfDay,
  isLoaded,
  languages,
  loadLanguage,
  pickLanguage,
} from '../public/js/interface/i18n.js';
import { translations } from './translations.js';

test('the list of languages matches the files', async () => {
  for (const directory of ['languages', 'city-names']) {
    const files = await readdir(new URL(`../public/js/interface/${directory}/`, import.meta.url));
    assert.deepEqual(languages.toSorted(), files.map((file) => file.replace('.js', '')).sort(), directory);
  }
});

test('a language can be used once it is loaded', async () => {
  assert.equal(isLoaded('fr'), false);
  assert.equal(await loadLanguage('fr'), true);
  assert.equal(isLoaded('fr'), true);
  assert.equal(createTranslator('fr')('happyNewYear'), translations.fr.happyNewYear);
  assert.equal(createTranslator('fr')('Europe/London'), 'Londres');
});

test('a language that cannot be loaded does not break the page', async (t) => {
  const warn = t.mock.method(console, 'warn', () => {});
  assert.equal(await loadLanguage('missing'), false);
  assert.equal(isLoaded('missing'), false);
  assert.equal(warn.mock.callCount(), 1);
});

test('without any language, built-in English texts stand in', () => {
  const translate = createTranslator('missing');
  assert.equal(describeTimeLeft(61, translate), '1 min 1 s left');
  assert.equal(translate('newYearIn', { city: translate('Europe/Paris') }), 'New Year in Europe/Paris');
});

test('the built-in texts are the English ones that the script writes', async () => {
  for (const [key, text] of Object.entries(builtInTexts)) assert.equal(text, translations.en[key], key);

  const written = new Set();
  for (const file of ['view.js', 'i18n.js']) {
    const code = await readFile(new URL(`../public/js/interface/${file}`, import.meta.url), 'utf8');
    for (const [line] of code.matchAll(/^.*(?:translate|#label)\(.*$/gm)) {
      for (const [, key] of line.matchAll(/'(\w+)'/g)) written.add(key);
    }
  }
  written.delete('title'); // Only translated once a language is loaded; index.html has it.
  assert.deepEqual([...written].sort(), Object.keys(builtInTexts).sort());
});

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

test('describeTimeLeft picks fitting units', async () => {
  await loadLanguage('de');
  const translate = createTranslator('de');
  assert.equal(describeTimeLeft(50 * 3600, translate), 'Noch 2 Tage 2 Std');
  assert.equal(describeTimeLeft(47 * 3600, translate), 'Noch 47 Std 0 Min');
  assert.equal(describeTimeLeft(3660, translate), 'Noch 1 Std 1 Min');
  assert.equal(describeTimeLeft(3600, translate), 'Noch 1 Std 0 Min');
  assert.equal(describeTimeLeft(61, translate), 'Noch 1 Min 1 Sek');
  assert.equal(describeTimeLeft(42, translate), 'Noch 42 Sekunden');
});

test('formatTimeOfDay follows the language, with Western digits everywhere', () => {
  const evening = new Date(2026, 11, 31, 19, 5);
  assert.equal(formatTimeOfDay(evening, 'de'), '19:05');
  assert.match(formatTimeOfDay(evening, 'en'), /^7:05\sPM$/);
  for (const language of languages) assert.match(formatTimeOfDay(evening, language), /(7|19)[:.]05/, language);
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
