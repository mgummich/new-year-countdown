import { config } from '../config.js';
import { createChoiceStore } from '../device/browser.js';
import { FALLBACK_LANGUAGE, loadLanguage, pickLanguage } from './i18n.js';

export const languageStore = createChoiceStore(config.languageStorageKey);

async function loadOwnLanguage() {
  const requested = new URLSearchParams(location.search).get('lang');
  const language = pickLanguage([requested, languageStore.load(), ...navigator.languages]);
  if (await loadLanguage(language)) return language;
  await loadLanguage(FALLBACK_LANGUAGE);
  return FALLBACK_LANGUAGE;
}

/**
 * Resolves to the visitor's language once its texts are there. index.html also runs this module as a script
 * of its own: main.js runs only after all its imports have arrived, and the texts should not wait for those.
 */
export const ownLanguageLoaded = loadOwnLanguage();
