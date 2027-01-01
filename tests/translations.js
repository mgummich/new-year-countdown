import { languages } from '../public/js/interface/i18n.js';

/** @param {'languages'|'city-names'} directory */
async function loadTexts(directory) {
  const load = async (language) => [
    language,
    (await import(`../public/js/interface/${directory}/${language}.js`)).default,
  ];
  return Object.fromEntries(await Promise.all(languages.map(load)));
}

export const interfaceTexts = await loadTexts('languages');
export const cityNames = await loadTexts('city-names');

/** All texts by language. The page itself loads only the languages it needs. */
export const translations = Object.fromEntries(
  languages.map((language) => [language, { ...interfaceTexts[language], ...cityNames[language] }]),
);
