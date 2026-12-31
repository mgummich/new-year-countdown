/** To add a language, copy one block and translate it. A test checks that no key is missing. */
export const translations = {
  de: {
    title: 'Silvester-Countdown',
    reset: 'Reset',
    resetConfirm: 'Sicher?',
    soundOn: 'Ton an',
    soundOff: 'Ton aus',
    fullscreen: 'Vollbild',
    almostNewYear: 'Gleich ist Neujahr!',
    happyNewYear: 'Frohes neues Jahr!',
    setupTitle: 'Wann ist Mitternacht?',
    setupIntro: 'In so vielen Minuten knallt es:',
    presetMinutes: '{minutes} Min',
    orAt: 'Oder um',
    go: 'Los',
    rehearsal: 'Probelauf ({seconds} Sekunden)',
    setupHint: 'Zurück hierher: oben zweimal auf Reset tippen.',
    leftHours: 'Noch {hours} Std {minutes} Min',
    leftMinutes: 'Noch {minutes} Min {seconds} Sek',
    leftSeconds: 'Noch {seconds} Sekunden',
  },
  en: {
    title: "New Year's Eve countdown",
    reset: 'Reset',
    resetConfirm: 'Sure?',
    soundOn: 'Sound on',
    soundOff: 'Sound off',
    fullscreen: 'Full screen',
    almostNewYear: "It's almost New Year!",
    happyNewYear: 'Happy New Year!',
    setupTitle: 'When is midnight?',
    setupIntro: 'Fireworks start in:',
    presetMinutes: '{minutes} min',
    orAt: 'Or at',
    go: 'Go',
    rehearsal: 'Rehearsal ({seconds} seconds)',
    setupHint: 'To come back here, tap Reset twice.',
    leftHours: '{hours} h {minutes} min left',
    leftMinutes: '{minutes} min {seconds} s left',
    leftSeconds: '{seconds} seconds left',
  },
};

const FALLBACK_LANGUAGE = 'en';

/** First supported language among tags such as "de-AT". */
export function pickLanguage(preferredTags) {
  const codes = preferredTags.filter(Boolean).map((tag) => tag.toLowerCase().split('-')[0]);
  return codes.find((code) => Object.hasOwn(translations, code)) ?? FALLBACK_LANGUAGE;
}

/** @returns {(key: string, params?: Record<string, string|number>) => string} */
export function createTranslator(language) {
  const messages = translations[language];
  return (key, params = {}) => messages[key].replace(/\{(\w+)\}/g, (_, name) => String(params[name]));
}

export function describeTimeLeft(remaining, translate) {
  const hours = Math.floor(remaining / 3600);
  const minutes = Math.floor(remaining / 60) % 60;
  const seconds = remaining % 60;
  if (hours > 0) return translate('leftHours', { hours, minutes });
  if (minutes > 0) return translate('leftMinutes', { minutes, seconds });
  return translate('leftSeconds', { seconds });
}
