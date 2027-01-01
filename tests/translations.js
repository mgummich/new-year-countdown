import { languages } from '../public/js/interface/i18n.js';

const load = async (language) => [language, (await import(`../public/js/interface/languages/${language}.js`)).default];

/** All texts by language. The page itself loads only the languages it needs. */
export const translations = Object.fromEntries(await Promise.all(languages.map(load)));
