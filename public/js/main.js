/** Composition root: creates the parts and wires them together. */
import {
  createScreenWakeLock,
  createTargetStore,
  registerServiceWorker,
  setUpFullscreenButton,
} from './browser.js';
import { config } from './config.js';
import { Countdown, Phase } from './countdown.js';
import { createTranslator, pickLanguage } from './i18n.js';
import { Sky } from './sky.js';
import { SoundEngine } from './sound.js';
import { nextOccurrence, pretendSecondOfDay } from './time.js';
import { Town } from './town.js';
import { View } from './view.js';

/** What the tower clock shows behind the setup dialog: five to twelve. */
const IDLE_REMAINING_SECONDS = 300;

const requestedLanguage = new URLSearchParams(location.search).get('lang');
const language = pickLanguage([requestedLanguage, ...navigator.languages]);
document.documentElement.lang = language;

const sound = new SoundEngine({ volume: config.volume });
const sky = new Sky(document.getElementById('sky'), {
  reducedMotion: matchMedia('(prefers-reduced-motion: reduce)').matches,
  onBurst: () => sound.bang(),
});
const town = new Town();
const view = new View({ translate: createTranslator(language), config });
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

function begin(targetMs) {
  targetStore.save(targetMs);
  wakeLock.enable();
  countdown.start(targetMs);
}

function reset() {
  targetStore.save(null);
  wakeLock.disable();
  sound.stopBells();
  countdown.stop();
}

view.bind({
  onStartIn(seconds) {
    sound.unlock();
    begin(Date.now() + seconds * 1000);
  },
  onStartAt(time) {
    sound.unlock();
    begin(nextOccurrence(time, new Date()));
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

const savedTarget = targetStore.load();
if (savedTarget !== null && savedTarget > Date.now() - config.resumeWindowMs) begin(savedTarget);
else reset();

registerServiceWorker('sw.js');
