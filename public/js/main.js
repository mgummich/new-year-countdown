/** Composition root: creates the parts and wires them together. */
import { config } from './config.js';
import { Countdown, Phase } from './countdown/countdown.js';
import { nextNewYear, nextOccurrence, pretendSecondOfDay } from './countdown/time.js';
import {
  createChoiceStore,
  createScreenWakeLock,
  createTargetStore,
  registerServiceWorker,
  setUpFullscreenButton,
  setUpInstallButton,
} from './device/browser.js';
import { SoundEngine } from './device/sound.js';
import { FALLBACK_LANGUAGE, isLoaded, languages, loadLanguage, pickLanguage } from './interface/i18n.js';
import { View } from './interface/view.js';
import { cities, suggestCity } from './scenery/cities.js';
import { DEFAULT_DESIGN, loadDesign } from './scenery/designs.js';
import { Sky } from './scenery/sky.js';
import { Town } from './scenery/town.js';

/** What the tower clock shows behind the setup dialog: five to twelve. */
const IDLE_REMAINING_SECONDS = 300;

// Before anything is awaited: the browser makes its offer only once.
setUpInstallButton(document.getElementById('install'));

const requestedLanguage = new URLSearchParams(location.search).get('lang');
const languageStore = createChoiceStore(config.languageStorageKey);
const designStore = createChoiceStore(config.designStorageKey);
/** The visitor's language, as opposed to the one of a city. */
let ownLanguage = pickLanguage([requestedLanguage, languageStore.load(), ...navigator.languages]);
if (!(await loadLanguage(ownLanguage))) {
  ownLanguage = FALLBACK_LANGUAGE;
  await loadLanguage(ownLanguage);
}

const sound = new SoundEngine({ volume: config.volume });
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const sky = new Sky(document.getElementById('sky'), {
  reducedMotion,
  onSound: (name, position) => sound.playFirework(name, position),
});
const town = new Town({ reducedMotion });
const view = new View({
  language: ownLanguage,
  config,
  languages,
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
/** The city on display, or null for the village. */
let currentTimeZone = null;
/** The latest choice in the language picker; earlier ones may still be loading. */
let chosenLanguage = null;

/** The latest choice in the design picker, for the same reason. */
let chosenDesign = null;
/** Draws places in the current design; useDesign() sets it. */
let drawPlace;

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
  currentTimeZone = timeZone;
  town.showScene(drawPlace(timeZone));
  sky.setSnowing(city?.snows ?? true);
  speakLanguageOf(city);
}

/** A slow connection must not hold up the countdown: until the city's language arrives, the visitor's own is shown. */
async function speakLanguageOf(city) {
  const timeZone = currentTimeZone;
  const language = city?.language ?? ownLanguage;
  if (!isLoaded(language)) {
    translatePage(ownLanguage);
    const canSpeak = await loadLanguage(language);
    if (!canSpeak || timeZone !== currentTimeZone) return;
  }
  translatePage(language);
}

function translatePage(language) {
  view.setLanguage(language);
  view.setCity(currentTimeZone, language === ownLanguage ? null : ownLanguage);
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

async function chooseLanguage(language) {
  chosenLanguage = language;
  const canSpeak = await loadLanguage(language);
  if (language !== chosenLanguage) return;
  if (canSpeak) {
    ownLanguage = language;
    languageStore.save(language);
    // Otherwise a `?lang=` in the address would win again after a reload.
    history.replaceState(null, '', location.pathname);
  }
  // Also after a failure, to reset the picker. A countdown may have started in the meantime.
  showPlace(currentTimeZone);
}

async function useDesign(name) {
  chosenDesign = name;
  const design = await loadDesign(name);
  if (name !== chosenDesign) return false;
  if (design === null) {
    await useDesign(DEFAULT_DESIGN);
    return false;
  }
  drawPlace = design.draw;
  sky.setColors(design.skyColors);
  view.setDesign(name, design.skyColors.paper);
  return true;
}

async function chooseDesign(name) {
  if (await useDesign(name)) designStore.save(name);
  // A countdown may have started in the meantime.
  town.showScene(drawPlace(currentTimeZone));
}

/** Where a tap is heard: -1 on the left, 1 on the right. */
const sideOf = ({ clientX }) => (clientX / innerWidth) * 2 - 1;

/** Something to do while waiting. The first match reacts, so the sky comes last: it takes every other tap. */
const toys = [
  {
    selector: '.moon',
    react() {
      town.winkMoon();
      sound.giggle();
    },
  },
  {
    selector: '#tower-clock',
    react() {
      town.wobbleClock();
      sound.ringBells(1);
    },
  },
  {
    // Animals in the scenes of the doodle.
    selector: '[data-toy]',
    react(event) {
      const figure = event.target.closest('[data-toy]');
      town.hop(figure);
      sound.playVoice(figure.dataset.toy, { side: sideOf(event) });
    },
  },
  {
    selector: '*',
    react(event) {
      sky.scatterStars(event.clientX, event.clientY);
      sound.playNote(1 - event.clientY / innerHeight, { side: sideOf(event) });
    },
  },
];

function play(event) {
  toys.find(({ selector }) => event.target.closest(selector)).react(event);
}

view.bind({
  onChooseLanguage: chooseLanguage,
  onChooseDesign: chooseDesign,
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
  if (!(event.target instanceof Element) || event.target.closest('button')) return;
  // Not in the final seconds: they belong to counting down together.
  if (currentPhase === Phase.COUNTING) play(event);
  if (currentPhase === Phase.CELEBRATING) {
    sky.launchRocket(event.clientX, Math.min(event.clientY, innerHeight * 0.7));
  }
});

await useDesign(designStore.load() ?? DEFAULT_DESIGN);
setUpFullscreenButton(document.getElementById('fullscreen'));
sky.start();

const saved = targetStore.load();
if (saved !== null && saved.targetMs > Date.now() - config.resumeWindowMs) {
  // The city may be gone from the list since it was saved.
  begin(saved.targetMs, Object.hasOwn(cities, saved.timeZone) ? saved.timeZone : null);
} else reset();

registerServiceWorker('sw.js');
