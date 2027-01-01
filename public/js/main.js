/** Composition root: creates the parts and wires them together. */
import { config } from './config.js';
import { Countdown, Phase } from './countdown/countdown.js';
import { nextNewYear, nextOccurrence, pretendSecondOfDay } from './countdown/time.js';
import {
  createLanguageStore,
  createScreenWakeLock,
  createTargetStore,
  registerServiceWorker,
  setUpFullscreenButton,
} from './device/browser.js';
import { SoundEngine } from './device/sound.js';
import { pickLanguage, translations } from './interface/i18n.js';
import { View } from './interface/view.js';
import { cities, suggestCity } from './scenery/cities.js';
import { Sky } from './scenery/sky.js';
import { Town } from './scenery/town.js';

/** What the tower clock shows behind the setup dialog: five to twelve. */
const IDLE_REMAINING_SECONDS = 300;

const requestedLanguage = new URLSearchParams(location.search).get('lang');
const languageStore = createLanguageStore(config.languageStorageKey);
/** The visitor's language, as opposed to the one of a city. */
let ownLanguage = pickLanguage([requestedLanguage, languageStore.load(), ...navigator.languages]);

const sound = new SoundEngine({ volume: config.volume });
const sky = new Sky(document.getElementById('sky'), {
  reducedMotion: matchMedia('(prefers-reduced-motion: reduce)').matches,
  onBurst: () => sound.bang(),
});
const town = new Town();
const view = new View({
  language: ownLanguage,
  config,
  languages: Object.keys(translations),
  timeZones: Object.keys(cities),
  suggestedTimeZone: suggestCity({
    timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
    language: ownLanguage,
    now: new Date(),
  }),
});
const wakeLock = createScreenWakeLock();
const targetStore = createTargetStore(config.storageKey);

let currentPhase = Phase.IDLE;

const countdown = new Countdown({
  finalSeconds: config.finalSeconds,
  onChange(state) {
    const { phase, remaining } = state;
    if (phase !== currentPhase) sky.setCelebrating(phase === Phase.CELEBRATING);
    currentPhase = phase;

    view.render(state);
    town.showTime(pretendSecondOfDay(phase === Phase.IDLE ? IDLE_REMAINING_SECONDS : Math.max(remaining, 0)));

    if (phase === Phase.FINAL) sound.beep({ urgent: remaining <= config.urgentSeconds });
    if (phase === Phase.CELEBRATING && -remaining <= config.bellsMaxDelaySeconds) {
      sound.ringBells(config.bellStrokes);
    }
  },
});

/** Shows a city with its scenery, weather and language, or, for null, the village in the visitor's language. */
function showPlace(timeZone) {
  const city = timeZone === null ? null : cities[timeZone];
  const language = city?.language ?? ownLanguage;
  town.showPlace(city);
  sky.setSnowing(city?.snows ?? true);
  view.setLanguage(language);
  view.setCity(timeZone, language === ownLanguage ? null : ownLanguage);
}

/** `timeZone` is set for a real New Year and null for a pretend one. */
function begin(targetMs, timeZone = null) {
  targetStore.save(targetMs, timeZone);
  showPlace(timeZone);
  wakeLock.enable();
  countdown.start(targetMs);
}

function reset() {
  targetStore.save(null);
  wakeLock.disable();
  sound.stopBells();
  showPlace(null);
  countdown.stop();
}

/** Only offered in the setup dialog, so the village is the place to show. */
function chooseLanguage(language) {
  ownLanguage = language;
  languageStore.save(language);
  // Otherwise a `?lang=` in the address would win again after a reload.
  history.replaceState(null, '', location.pathname);
  showPlace(null);
}

view.bind({
  onChooseLanguage: chooseLanguage,
  onStartIn(seconds) {
    sound.unlock();
    begin(Date.now() + seconds * 1000);
  },
  onStartAt(time) {
    sound.unlock();
    begin(nextOccurrence(time, new Date()));
  },
  onStartCity(timeZone) {
    sound.unlock();
    begin(nextNewYear(timeZone, new Date()), timeZone);
  },
  onReset: reset,
  onToggleSound() {
    sound.unlock();
    return sound.toggle();
  },
});

// pointerup, because touch browsers do not accept pointerdown as a gesture that unlocks audio.
document.addEventListener('pointerup', (event) => {
  if (currentPhase === Phase.IDLE) return;
  sound.unlock(); // Needed after a reload, when no start button was pressed.
  const isButton = event.target instanceof Element && event.target.closest('button');
  if (currentPhase === Phase.CELEBRATING && !isButton) {
    sky.launchRocket(event.clientX, Math.min(event.clientY, innerHeight * 0.7));
  }
});

setUpFullscreenButton(document.getElementById('fullscreen'));
sky.start();

const saved = targetStore.load();
if (saved !== null && saved.targetMs > Date.now() - config.resumeWindowMs) {
  // The city may be gone from the list since it was saved.
  begin(saved.targetMs, Object.hasOwn(cities, saved.timeZone) ? saved.timeZone : null);
} else reset();

registerServiceWorker('sw.js');
