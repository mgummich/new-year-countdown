import { GameScene } from './game-scene.js';
import { isPlayKey } from './keys.js';
import { Run } from './run.js';
import { runners } from './runners.js';

/** After a pause, such as in a hidden tab, the run goes on where it was. */
const MAX_FRAME_S = 0.05;
/** Children still tap when they have just crashed: the button to play again must not appear under the finger. */
const CRASH_PAUSE_MS = 700;

const byId = (id) => document.getElementById(id);

/** Called in every frame: writing the same number again would make the browser lay out its text again. */
function showNumber(id, number) {
  const element = byId(id);
  const text = String(number);
  if (element.textContent !== text) element.textContent = text;
}

/**
 * The jump-and-run game in front of the town. Owns the controls and the panel while it is open, GameScene draws;
 * `data-game` on the root element lets style.css hide everything that would be in the way.
 */
export class Game {
  #levels;
  #scene;
  #onJump;
  #onCrash;
  #run = null;
  /** Runs out when the game closes, and with it all listeners. Null while closed. */
  #session = null;
  #frame = 0;
  #crashTimer = 0;
  #previousTime = null;
  /** The best score of each level, by its name. */
  #best = new Map();
  /** Whose animal the visitor has chosen, or null. */
  #chosenCountry = null;

  /**
   * @param {object} options
   * @param {typeof import('../config.js').config.gameLevels} options.levels
   * @param {import('../device/browser.js').ChoiceStore} options.animalStore keeps the chosen country
   * @param {import('../device/browser.js').ChoiceStore} options.levelStore keeps the chosen level
   * @param {import('../scenery/town.js').Town} options.town scrolls by while the animal runs
   * @param {boolean} options.reducedMotion keeps the town still; only the obstacles move
   * @param {(voice: string) => void} options.onJump receives the animal's voice from device/animal-voices.js
   * @param {() => void} options.onCrash
   */
  constructor({ levels, animalStore, levelStore, town, reducedMotion, onJump, onCrash }) {
    this.#levels = levels;
    this.#scene = new GameScene({ town, reducedMotion });
    this.#onJump = onJump;
    this.#onCrash = onCrash;
    this.#restoreChoices(animalStore.load(), levelStore.load());
    byId('game-animal').addEventListener('change', (event) => {
      this.#chosenCountry = event.target.value;
      animalStore.save(this.#chosenCountry);
      this.#showRunner(this.#chosenCountry);
    });
    byId('game-level').addEventListener('change', () => {
      levelStore.save(this.#level);
      this.#renderScore();
    });
    byId('game-again').addEventListener('click', () => this.#start());
    byId('stop-game').addEventListener('click', () => this.close());
  }

  /** Cannot change during a run: the picker is in the panel, which only shows afterwards. */
  get #level() {
    return byId('game-level').value;
  }

  get #bestScore() {
    return this.#best.get(this.#level) ?? 0;
  }

  get isOpen() {
    return this.#session !== null;
  }

  /** @param {string} country whose animal runs, unless the visitor has chosen one before */
  open(country) {
    if (this.isOpen) return;
    this.#session = new AbortController();
    const { signal } = this.#session;
    document.addEventListener('pointerdown', (event) => this.#handleTap(event), { signal });
    document.addEventListener('keydown', (event) => this.#handleKey(event), { signal });
    addEventListener('resize', () => this.#fitToWindow(), { signal });

    document.documentElement.dataset.game = 'open'; // First, because hidden drawings have no size.
    byId('stop-game').hidden = false;
    this.#listCountries();
    this.#showRunner(this.#chosenCountry ?? country);
    this.#start();
  }

  close() {
    if (!this.isOpen) return;
    // After a crash it is already kept, and the picker may show another level by now.
    if (!this.#run.isOver) this.#keepBestScore();
    this.#session.abort();
    this.#session = null;
    cancelAnimationFrame(this.#frame);
    clearTimeout(this.#crashTimer);
    delete document.documentElement.dataset.game;
    byId('game-panel').hidden = true;
    byId('stop-game').hidden = true;
    this.#scene.leave();
  }

  /** Ignores what this version does not know, such as a level that no longer exists. */
  #restoreChoices(country, level) {
    if (Object.hasOwn(runners, country)) this.#chosenCountry = country;
    if (Object.hasOwn(this.#levels, level)) byId('game-level').value = level;
  }

  #start() {
    byId('game-panel').hidden = true;
    this.#run = new Run(this.#levels[this.#level]);
    this.#previousTime = null;
    this.#fitToWindow();
    this.#frame = requestAnimationFrame((time) => this.#nextFrame(time));
  }

  #nextFrame(time) {
    const seconds = Math.min((time - (this.#previousTime ?? time)) / 1000, MAX_FRAME_S);
    this.#previousTime = time;
    this.#run.advance(seconds, this.#scene.sight);
    this.#render();
    if (this.#run.isOver) this.#end();
    else this.#frame = requestAnimationFrame((next) => this.#nextFrame(next));
  }

  #end() {
    this.#keepBestScore();
    this.#renderScore();
    this.#onCrash();
    this.#crashTimer = setTimeout(() => {
      byId('game-panel').hidden = false;
      byId('game-again').focus({ preventScroll: true }); // So that the space bar starts the next run.
    }, CRASH_PAUSE_MS);
  }

  #keepBestScore() {
    this.#best.set(this.#level, Math.max(this.#bestScore, this.#run.score));
  }

  #handleTap(event) {
    if (event.button === 0 && !event.target.closest('button, select, #game-panel')) this.#jump();
  }

  #handleKey(event) {
    // On a picker, Escape only closes its list.
    if (event.key === 'Escape' && !event.target.closest('select')) this.close();
    if (!isPlayKey(event)) return;
    event.preventDefault();
    if (byId('game-panel').hidden) this.#jump();
    else this.#start();
  }

  #jump() {
    if (this.#run.isOver) return;
    if (this.#run.isOnGround) this.#onJump(this.#scene.voice);
    this.#run.jump();
  }

  #fitToWindow() {
    this.#scene.fitToWindow();
    this.#render();
  }

  #render() {
    this.#scene.render(this.#run);
    this.#renderScore();
  }

  #renderScore() {
    showNumber('game-score', this.#run.score);
    showNumber('game-best', this.#bestScore);
  }

  #showRunner(country) {
    byId('game-animal').value = country;
    this.#scene.showRunner(country);
  }

  /** In the language of the page. Browsers know the names of all countries. */
  #listCountries() {
    const { lang } = document.documentElement;
    const names = new Intl.DisplayNames([lang], { type: 'region' });
    const options = Object.keys(runners).map((country) => new Option(names.of(country), country));
    options.sort((a, b) => a.text.localeCompare(b.text, lang));
    byId('game-animal').replaceChildren(...options);
  }
}
