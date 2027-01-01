import assert from 'node:assert/strict';
import { test } from 'node:test';
import { VisitorLanguage } from '../public/js/interface/visitor-language.js';

/** Loads every language except the ones in `missing`, which a test may change. */
async function startWith(preferred, missing = new Set()) {
  const language = new VisitorLanguage(preferred, async (name) => !missing.has(name));
  await language.start();
  return { language, missing };
}

/** Loads nothing until the test delivers it. */
function createSlowLoader() {
  const deliveries = new Map();
  const load = (name) => new Promise((resolve) => deliveries.set(name, resolve));
  return { load, deliver: (name, canSpeak = true) => deliveries.get(name)(canSpeak) };
}

test('the page speaks the preferred language', async () => {
  const { language } = await startWith('fr');
  assert.equal(language.current, 'fr');
  assert.equal(await language.retry(), false, 'nothing to make up for');
});

test('the page speaks English until a retry succeeds', async () => {
  const { language, missing } = await startWith('fr', new Set(['fr']));
  assert.equal(language.current, 'en');
  assert.equal(await language.retry(), false);
  assert.equal(language.current, 'en');

  missing.clear();
  assert.equal(await language.retry(), true);
  assert.equal(language.current, 'fr');
  assert.equal(await language.retry(), false);
});

test('a retry also helps if English itself was missing', async () => {
  const { language, missing } = await startWith('en', new Set(['en']));
  missing.clear();
  assert.equal(await language.retry(), true);
  assert.equal(language.current, 'en');
});

test('a choice that fails changes nothing, and a retry still brings the preferred language', async () => {
  const { language, missing } = await startWith('fr', new Set(['fr', 'es']));
  assert.equal(await language.choose('es'), true);
  assert.equal(language.current, 'en');

  missing.clear();
  assert.equal(await language.retry(), true);
  assert.equal(language.current, 'fr');
});

test('a retry does not replace a choice, not even the fallback language', async () => {
  const { language, missing } = await startWith('fr', new Set(['fr']));
  await language.choose('en');
  missing.clear();
  assert.equal(await language.retry(), false);
  assert.equal(language.current, 'en');
});

test('of two quick choices the last one wins', async () => {
  const { load, deliver } = createSlowLoader();
  const language = new VisitorLanguage('de', load);
  const first = language.choose('fr');
  const second = language.choose('es');
  deliver('es');
  assert.equal(await second, true);
  deliver('fr');
  assert.equal(await first, false);
  assert.equal(language.current, 'es');
});

test('a choice made during a retry wins, whichever arrives first', async () => {
  for (const order of [
    ['fr', 'es'],
    ['es', 'fr'],
  ]) {
    const { load, deliver } = createSlowLoader();
    const language = new VisitorLanguage('fr', load);
    const started = language.start();
    deliver('fr', false);
    await new Promise(setImmediate); // Only now does it ask for English.
    deliver('en');
    await started;

    const pending = [language.retry(), language.choose('es')];
    for (const name of order) deliver(name);
    await Promise.all(pending);
    assert.equal(language.current, 'es', order.join());
  }
});
