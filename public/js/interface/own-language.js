import { config } from '../config.js';
import { createChoiceStore } from '../device/browser.js';
import { pickLanguage } from './i18n.js';
import { VisitorLanguage } from './visitor-language.js';

export const languageStore = createChoiceStore(config.languageStorageKey);

const requested = new URLSearchParams(location.search).get('lang');
/** The page always speaks it, whatever city is on display. */
export const visitorLanguage = new VisitorLanguage(
  pickLanguage([requested, languageStore.load(), ...navigator.languages]),
);

/**
 * Resolves once the texts are there, or could not be loaded. index.html also runs this module as a script
 * of its own: main.js runs only after all its imports have arrived, and the texts should not wait for those.
 */
export const ownLanguageLoaded = visitorLanguage.start();
