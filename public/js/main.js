/** Composition root: creates the parts and wires them together. */
import { config } from './config.js';
import { Countdown, Phase } from './countdown/countdown.js';
import { nextNewYear, nextOccurrence, pretendSecondOfDay, suggestStartTime } from './countdown/time.js';
import { deployment } from './deployment.js';
import {
  canShareLinks,
  createChoiceStore,
  createScreenWakeLock,
  createTargetStore,
  registerServiceWorker,
  setUpFullscreenButton,
  setUpInstallButton,
  shareLink,
} from './device/browser.js';
import { SoundEngine } from './device/sound.js';
import { isPlayKey } from './game/keys.js';
import { StartSignal } from './game/start-signal.js';
import { languages, loadLanguage } from './interface/i18n.js';
import { languageStore, ownLanguageLoaded, visitorLanguage } from './interface/own-language.js';
import { View } from './interface/view.js';
import { cities, suggestCity } from './scenery/cities.js';
import { DEFAULT_DESIGN, loadDesign } from './scenery/designs.js';
import { Sky } from './scenery/sky.js';
import { Town } from './scenery/town.js';
import { countdownParameters, isSessionId, readCountdownLink, withParameters } from './sharing/countdown-link.js';
import { LiveSession } from './sharing/live-session.js';
import { createQrCode } from './sharing/qr-code.js';

/** What the tower clock shows behind the setup dialog: five to twelve. */
const IDLE_REMAINING_SECONDS = 300;

// Before anything is awaited: the browser makes its offer only once.
setUpInstallButton(document.getElementById('install'));

const designStore = createChoiceStore(config.designStorageKey);
const firstDesign = designStore.load() ?? DEFAULT_DESIGN;
// Only a head start, while the texts are still loading: useDesign() below waits for it.
loadDesign(firstDesign);
await ownLanguageLoaded;

const sound = new SoundEngine({ volume: config.volume });
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const sky = new Sky(document.getElementById('sky'), {
  reducedMotion,
  onSound: (name, position) => sound.playFirework(name, position),
});
const town = new Town({ reducedMotion });
/** The city of the visitor, or the closest one. */
const suggestedTimeZone = suggestCity({
  timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
  language: visitorLanguage.current,
  now: new Date(),
});
const view = new View({
  language: visitorLanguage.current,
  config,
  languages,
  timeZones: Object.keys(cities),
  suggestedTimeZone,
  canShare: canShareLinks(),
});
const wakeLock = createScreenWakeLock();
const targetStore = createTargetStore(config.storageKey);
const session = new LiveSession({
  isAvailable: deployment.liveSessions,
  store: createChoiceStore(config.sessionStorageKey),
  onChange: followHost,
});

let currentPhase = Phase.IDLE;
/** Null while no countdown runs. */
let currentTargetMs = null;
/** The city on display, or null for the village. */
let currentTimeZone = null;
/** The latest choice in the design picker; earlier ones may still be loading. */
let chosenDesign = null;
/** Null until somebody plays for the first time: most of its code loads only then. */
let game = null;
const startSignal = new StartSignal(config.gameStart);
/** Draws places in the current design; useDesign() sets it. Somebody may start before the saved one has loaded. */
let { draw: drawPlace } = await loadDesign(DEFAULT_DESIGN);

const countdown = new Countdown({
  finalSeconds: config.finalSeconds,
  onChange(state) {
    const { phase, remaining } = state;
    if (phase !== currentPhase) sky.setCelebrating(phase === Phase.CELEBRATING);
    currentPhase = phase;
    if (phase !== Phase.COUNTING) game?.close(); // The final seconds belong to counting down together.

    view.render(state);
    town.showTime(pretendSecondOfDay(phase === Phase.IDLE ? IDLE_REMAINING_SECONDS : Math.max(remaining, 0)));

    if (phase === Phase.FINAL) sound.beep({ urgent: remaining <= config.urgentSeconds });
    if (phase === Phase.CELEBRATING && -remaining <= config.bellsMaxDelaySeconds) {
      sound.ringBells(config.bellStrokes);
    }
  },
});

/** Shows a city with its scenery and weather, or, for null, the village. The language stays the visitor's. */
function showPlace(timeZone) {
  const city = timeZone === null ? null : cities[timeZone];
  currentTimeZone = timeZone;
  town.showScene(drawPlace(timeZone));
  sky.setSnowing(city?.snows ?? true);
  view.setLanguage(visitorLanguage.current);
  view.setCity(timeZone);
  greetInLanguageOf(city);
}

/** At midnight a city greets in its own language too. That language may arrive late or never: nothing waits for it. */
async function greetInLanguageOf(city) {
  const timeZone = currentTimeZone;
  const language = city?.language ?? visitorLanguage.current;
  view.setSecondGreeting(null);
  if (language === visitorLanguage.current || !(await loadLanguage(language))) return;
  // The place and the visitor's language may have changed in the meantime.
  if (timeZone === currentTimeZone && language !== visitorLanguage.current) view.setSecondGreeting(language);
}

/** `timeZone` is set for a real New Year and null for a pretend one. */
function begin(targetMs, timeZone = null) {
  game?.close(); // A host may start another countdown while a guest plays.
  targetStore.save(targetMs, timeZone, session.followedId);
  showPlace(timeZone);
  wakeLock.enable();
  sound.stopBells(); // A host may start the next countdown while guests still celebrate.
  countdown.start(targetMs);
  announceCountdown(targetMs);
}

function reset() {
  targetStore.save(null);
  view.suggestStartTime(suggestStartTime(config.suggestedStartTime, new Date()));
  wakeLock.disable();
  sound.stopBells();
  showPlace(null);
  countdown.stop();
  announceCountdown(null);
}

/** Somebody who starts a countdown of their own no longer wants to follow another one. */
function beginOwn(targetMs, timeZone = null) {
  session.stopFollowing();
  begin(targetMs, timeZone);
}

/** Keeps the address a link to the countdown on display, and tells guests about it. */
function announceCountdown(targetMs) {
  currentTargetMs = targetMs;
  changeAddress(addressOfCountdown(session.followedId));
  publishCountdown();
}

const publishCountdown = () => session.publish({ targetMs: currentTargetMs, timeZone: currentTimeZone });

const addressOfCountdown = (sessionId) =>
  countdownParameters({ targetMs: currentTargetMs, timeZone: currentTimeZone, sessionId });

const changeAddress = (parameters) => history.replaceState(null, '', withParameters(location.href, parameters));

/** From here on, guests follow this device, if the site has live sessions. */
function createLinkForGuests() {
  session.host();
  publishCountdown();
  // Without `lang`, so that the page greets every guest in their own language.
  return withParameters(location.origin + location.pathname, addressOfCountdown(session.linkId));
}

const isCity = (timeZone) => Object.hasOwn(cities, timeZone);
/** Looks back a little, so that a reload or a late guest joins the celebration. */
const earliestTargetMs = () => Date.now() - config.resumeWindowMs;

/** The host of the followed session has started or reset a countdown. */
function followHost({ targetMs, timeZone }) {
  const isRunning = targetMs !== null && targetMs > earliestTargetMs();
  if (!isRunning) {
    // The fireworks of the guests go on when the host has seen enough.
    if (currentPhase !== Phase.IDLE && currentPhase !== Phase.CELEBRATING) reset();
    return;
  }
  const city = isCity(timeZone) ? timeZone : null;
  if (targetMs !== currentTargetMs || city !== currentTimeZone) begin(targetMs, city);
}

/** @returns {{targetMs: number, timeZone: string|null, sessionId: string|null}|null} */
function loadSavedCountdown() {
  const saved = targetStore.load();
  if (saved === null || saved.targetMs <= earliestTargetMs()) return null;
  return {
    ...saved,
    // The city may be gone from the list since it was saved.
    timeZone: isCity(saved.timeZone) ? saved.timeZone : null,
    // Earlier versions also saved malformed ones from links.
    sessionId: isSessionId(saved.sessionId) ? saved.sessionId : null,
  };
}

/** Opens a link or resumes the countdown of this device. A link replaces another countdown only after a question. */
function openCountdown() {
  const saved = loadSavedCountdown();
  const linked = readCountdownLink(location.href, {
    isCity,
    earliestMs: earliestTargetMs(),
    canFollow: deployment.liveSessions,
  });
  const opened = saved !== null && linked !== null && !mayReplace(saved, linked) ? saved : (linked ?? saved);
  if (opened === null) {
    session.stopHosting(); // The party is over: old links must not lead to the next one.
    reset();
    return;
  }
  session.follow(opened.sessionId);
  if (opened.targetMs === null) reset();
  else begin(opened.targetMs, opened.timeZone);
}

function mayReplace(saved, linked) {
  // In the same session, the saved countdown is newer than the one in the link.
  if (session.isOwn(linked.sessionId)) return false;
  if (linked.sessionId !== null && linked.sessionId === saved.sessionId) return false;
  const isOver = saved.targetMs <= Date.now();
  const isSame = linked.targetMs === saved.targetMs && linked.timeZone === saved.timeZone;
  // Nothing to gain, but a followed session to lose.
  if (isSame && linked.sessionId === null) return false;
  // Also asks if only the session differs: from then on, somebody else would control the countdown.
  return isOver || view.confirmReplacing();
}

async function chooseLanguage(language) {
  if (!(await visitorLanguage.choose(language))) return;
  if (visitorLanguage.current === language) {
    languageStore.save(language);
    // Otherwise a `?lang=` in the address would win again after a reload.
    changeAddress({ lang: null });
  }
  // Also after a failure, to reset the picker. A countdown may have started in the meantime.
  showPlace(currentTimeZone);
}

async function retryLanguage() {
  if (await visitorLanguage.retry()) showPlace(currentTimeZone);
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

const loadGameCode = () => import('./game/game.js');

/** Taps and keys count together. */
function countTowardsGame() {
  const { presses, hintFromPress } = config.gameStart;
  const missing = startSignal.press(performance.now());
  if (missing === 0) {
    view.hideGameHint();
    playGame();
  } else if (missing <= presses - hintFromPress) {
    view.showGameHint(missing);
    // A head start on slow connections. If it fails, playGame() tries again and reports it.
    loadGameCode().catch(() => {});
  } else view.hideGameHint();
}

async function playGame() {
  sound.unlock();
  try {
    const { Game } = await loadGameCode();
    game ??= new Game({
      levels: config.gameLevels,
      animalStore: createChoiceStore(config.gameAnimalStorageKey),
      levelStore: createChoiceStore(config.gameLevelStorageKey),
      town,
      reducedMotion,
      onJump: (voice) => sound.playVoice(voice),
      onCrash: () => sound.playNote(0),
    });
  } catch (error) {
    console.warn('Game not loaded:', error);
    return;
  }
  // The countdown may have moved on while the game was loading.
  if (currentPhase === Phase.COUNTING) game.open(cities[currentTimeZone ?? suggestedTimeZone].country);
}

view.bind({
  onChooseLanguage: chooseLanguage,
  onChooseDesign: chooseDesign,
  onStartIn(seconds) {
    sound.unlock();
    beginOwn(Date.now() + seconds * 1000);
  },
  onStartAt(time) {
    sound.unlock();
    beginOwn(nextOccurrence(time, new Date()));
  },
  onStartCity(timeZone) {
    sound.unlock();
    beginOwn(nextNewYear(timeZone, new Date()), timeZone);
  },
  onShare: () => shareLink({ title: document.title, url: createLinkForGuests() }),
  onShowQrCode: () => createQrCode(createLinkForGuests()),
  onReset() {
    session.stopFollowing();
    reset();
  },
  onToggleSound() {
    sound.unlock();
    return sound.toggle();
  },
});

// pointerup, because touch browsers do not accept pointerdown as a gesture that unlocks audio.
document.addEventListener('pointerup', (event) => {
  if (currentPhase === Phase.IDLE) return;
  sound.unlock(); // Needed after a reload, when no start button was pressed.
  if (game?.isOpen) return; // It has its own controls.
  if (!(event.target instanceof Element) || event.target.closest('button, dialog')) return;
  // Not in the final seconds: they belong to counting down together.
  if (currentPhase === Phase.COUNTING) {
    play(event);
    countTowardsGame();
  }
  if (currentPhase === Phase.CELEBRATING) {
    sky.launchRocket(event.clientX, Math.min(event.clientY, innerHeight * 0.7));
  }
});

// A clicked button would take the focus, and with it the space bar from the game. Safari never gives it the focus.
for (const buttons of document.querySelectorAll('[data-no-focus-on-click]')) {
  buttons.addEventListener('mousedown', (event) => event.preventDefault());
}

document.addEventListener('keydown', (event) => {
  if (currentPhase !== Phase.COUNTING || game?.isOpen || !isPlayKey(event)) return;
  event.preventDefault();
  countTowardsGame();
});

await useDesign(firstDesign);
setUpFullscreenButton(document.getElementById('fullscreen'));
sky.start();

await session.prepare();
openCountdown();
addEventListener('online', retryLanguage);
// A single request can fail without the browser ever going offline. Does nothing once the language is there.
setInterval(retryLanguage, config.languageRetryMs);

registerServiceWorker('sw.js');
