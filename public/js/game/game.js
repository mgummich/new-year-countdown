import { isPlayKey } from './keys.js';
import { obstacles } from './obstacles.js';
import { Run } from './run.js';
import { runners } from './runners.js';

/** In units of the page's SVG: where the animals run, and the box that each of them fills. */
const PATH_Y = 575;
const MAX_RUNNER_WIDTH = 110;
const MAX_RUNNER_HEIGHT = 84;
/** From the left edge of the screen to the animal: a part of the view, but not too far in on wide screens. */
const RUNNER_POSITION = 0.2;
const MAX_RUNNER_OFFSET = 260;
/** After a pause, such as in a hidden tab, the run goes on where it was. */
const MAX_FRAME_S = 0.05;
/** Children still tap when they have just crashed: the button to play again must not appear under the finger. */
const CRASH_PAUSE_MS = 700;

const byId = (id) => document.getElementById(id);

/**
 * The jump-and-run game in front of the town. Owns its part of the DOM and the controls while it is open;
 * `data-game` on the root element lets style.css hide everything that would be in the way.
 */
export class Game {
  #levels;
  #town;
  #reducedMotion;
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
  #country = null;
  #wasChosen = false;
  /** The visible part of the SVG: its left edge and width. */
  #view = { left: 0, width: 800 };
  #runnerX = 0;
  /** The elements of the obstacles on display. */
  #obstacleElements = new Map();

  /**
   * @param {object} options
   * @param {typeof import('../config.js').config.gameLevels} options.levels
   * @param {import('../scenery/town.js').Town} options.town scrolls by while the animal runs
   * @param {boolean} options.reducedMotion keeps the town still; only the obstacles move
   * @param {(voice: string) => void} options.onJump receives the animal's voice from device/animal-voices.js
   * @param {() => void} options.onCrash
   */
  constructor({ levels, town, reducedMotion, onJump, onCrash }) {
    this.#levels = levels;
    this.#town = town;
    this.#reducedMotion = reducedMotion;
    this.#onJump = onJump;
    this.#onCrash = onCrash;
    byId('game-animal').addEventListener('change', (event) => {
      this.#wasChosen = true;
      this.#showRunner(event.target.value);
    });
    byId('game-level').addEventListener('change', () => this.#renderScore());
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
    addEventListener('resize', () => this.#measure(), { signal });

    document.documentElement.dataset.game = 'open'; // First, because hidden drawings have no size.
    byId('stop-game').hidden = false;
    this.#listCountries();
    this.#showRunner(this.#wasChosen ? this.#country : country);
    this.#start();
  }

  close() {
    if (!this.isOpen) return;
    this.#session.abort();
    this.#session = null;
    cancelAnimationFrame(this.#frame);
    clearTimeout(this.#crashTimer);
    delete document.documentElement.dataset.game;
    byId('game-panel').hidden = true;
    byId('stop-game').hidden = true;
    this.#town.stopScrolling();
  }

  #start() {
    byId('game-panel').hidden = true;
    byId('game-obstacles').replaceChildren();
    this.#obstacleElements.clear();
    this.#run = new Run(this.#levels[this.#level]);
    this.#previousTime = null;
    this.#measure();
    this.#frame = requestAnimationFrame((time) => this.#nextFrame(time));
  }

  #nextFrame(time) {
    const seconds = Math.min((time - (this.#previousTime ?? time)) / 1000, MAX_FRAME_S);
    this.#previousTime = time;
    const behind = this.#runnerX - this.#view.left;
    this.#run.advance(seconds, { behind, ahead: this.#view.width - behind });
    this.#render();
    if (this.#run.isOver) this.#end();
    else this.#frame = requestAnimationFrame((next) => this.#nextFrame(next));
  }

  #end() {
    this.#best.set(this.#level, Math.max(this.#bestScore, this.#run.score));
    this.#renderScore();
    this.#onCrash();
    this.#crashTimer = setTimeout(() => {
      byId('game-panel').hidden = false;
      byId('game-again').focus({ preventScroll: true }); // So that the space bar starts the next run.
    }, CRASH_PAUSE_MS);
  }

  #handleTap(event) {
    if (event.button === 0 && !event.target.closest('button, select, #game-panel')) this.#jump();
  }

  #handleKey(event) {
    if (event.key === 'Escape') this.close();
    if (!isPlayKey(event)) return;
    event.preventDefault();
    if (byId('game-panel').hidden) this.#jump();
    else this.#start();
  }

  #jump() {
    if (this.#run.isOver) return;
    if (this.#run.isOnGround) this.#onJump(byId('game-runner').querySelector('[data-toy]').dataset.toy);
    this.#run.jump();
  }

  /** The town is scaled by height, so narrow screens show less of it. */
  #measure() {
    const { width, height } = byId('town').viewBox.baseVal;
    const visibleWidth = (innerWidth / byId('town').clientHeight) * height;
    this.#view = { left: (width - visibleWidth) / 2, width: visibleWidth };
    this.#runnerX = this.#view.left + Math.min(visibleWidth * RUNNER_POSITION, MAX_RUNNER_OFFSET);
    if (!this.#reducedMotion) this.#town.startScrolling(this.#view);
    this.#render();
  }

  #render() {
    const { distance, height, isOnGround, isOver } = this.#run;
    const isTrotting = isOnGround && !isOver && !this.#reducedMotion;
    const bounce = isTrotting ? Math.abs(Math.sin(distance / 22)) * 5 : 0;
    const tilt = isTrotting ? Math.sin(distance / 22) * 3 : 0;
    const y = PATH_Y - height - bounce;
    byId('game-runner').setAttribute('transform', `translate(${this.#runnerX} ${y}) rotate(${tilt})`);
    if (!this.#reducedMotion) this.#town.scrollTo(distance);
    this.#renderObstacles();
    this.#renderScore();
  }

  #renderObstacles() {
    const { distance } = this.#run;
    const layer = byId('game-obstacles');
    layer.setAttribute('transform', `translate(${this.#runnerX - distance} ${PATH_Y})`);
    const current = new Set(this.#run.obstacles);
    for (const [obstacle, element] of this.#obstacleElements) {
      if (current.has(obstacle)) continue;
      element.remove();
      this.#obstacleElements.delete(obstacle);
    }
    for (const obstacle of current) {
      if (this.#obstacleElements.has(obstacle)) continue;
      const element = document.createElementNS('http://www.w3.org/2000/svg', 'g');
      element.setAttribute('transform', `translate(${obstacle.at})`);
      element.innerHTML = obstacles[obstacle.kind]; // Safe: the markup is built from constants only.
      layer.append(element);
      this.#obstacleElements.set(obstacle, element);
    }
  }

  #renderScore() {
    byId('game-score').textContent = this.#run.score;
    byId('game-best').textContent = this.#bestScore;
  }

  /** Scales every animal to the same size, with its feet on the path. */
  #showRunner(country) {
    this.#country = country;
    byId('game-animal').value = country;
    const drawing = byId('game-drawing');
    drawing.innerHTML = runners[country]; // Safe: the markup is built from constants only.
    const { x, y, width, height } = drawing.getBBox();
    const scale = Math.min(MAX_RUNNER_WIDTH / width, MAX_RUNNER_HEIGHT / height);
    drawing.setAttribute('transform', `scale(${scale}) translate(${-x - width / 2} ${-y - height})`);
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
