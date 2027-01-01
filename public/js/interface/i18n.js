/** One file per language in languages/ and in city-names/, loaded when they are needed. Tests check that the files are complete. */
export const languages = [
  'ar',
  'bn',
  'de',
  'el',
  'en',
  'es',
  'fr',
  'hi',
  'id',
  'it',
  'ja',
  'ko',
  'nl',
  'pl',
  'pt',
  'ru',
  'sw',
  'th',
  'tr',
  'uk',
  'zh',
];

/** Texts of the languages loaded so far. */
const loadedMessages = new Map();

const RIGHT_TO_LEFT_LANGUAGES = ['ar'];
export const FALLBACK_LANGUAGE = 'en';

export const isLoaded = (language) => loadedMessages.has(language);

/** @returns {Promise<boolean>} whether the language can be used now; loading may fail on a bad connection */
export async function loadLanguage(language) {
  if (isLoaded(language)) return true;
  try {
    const files = await Promise.all([import(`./languages/${language}.js`), import(`./city-names/${language}.js`)]);
    loadedMessages.set(language, Object.assign({}, ...files.map((file) => file.default)));
    return true;
  } catch (error) {
    console.warn(`Language "${language}" not loaded:`, error);
    return false;
  }
}

/** First supported language among tags such as "de-AT". */
export function pickLanguage(preferredTags) {
  const codes = preferredTags.filter(Boolean).map((tag) => tag.toLowerCase().split('-')[0]);
  return codes.find((code) => languages.includes(code)) ?? FALLBACK_LANGUAGE;
}

export function textDirection(language) {
  return RIGHT_TO_LEFT_LANGUAGES.includes(language) ? 'rtl' : 'ltr';
}

/**
 * If not even English could be loaded, keys stand in for the texts: the countdown must work all the same.
 * @returns {(key: string, params?: Record<string, string|number>) => string}
 */
export function createTranslator(language) {
  const messages = loadedMessages.get(language) ?? {};
  return (key, params = {}) => (messages[key] ?? key).replace(/\{(\w+)\}/g, (_, name) => String(params[name]));
}

export function describeTimeLeft(remaining, translate) {
  const hours = Math.floor(remaining / 3600);
  const minutes = Math.floor(remaining / 60) % 60;
  const seconds = remaining % 60;
  // Days only from 48 hours on, so no language needs a singular form.
  if (hours >= 48) return translate('leftDays', { days: Math.floor(hours / 24), hours: hours % 24 });
  if (hours > 0) return translate('leftHours', { hours, minutes });
  if (minutes > 0) return translate('leftMinutes', { minutes, seconds });
  return translate('leftSeconds', { seconds });
}

/** The time of day on this device, in Western digits like every other number on the page. */
export function formatTimeOfDay(moment, language) {
  const options = { hour: 'numeric', minute: '2-digit', numberingSystem: 'latn' };
  return new Intl.DateTimeFormat(language, options).format(moment);
}
