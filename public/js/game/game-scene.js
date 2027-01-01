import { obstacles } from './obstacles.js';
import { runners } from './runners.js';

/** In units of the page's SVG: where the animals run, and the box that each of them fills. */
const PATH_Y = 575;
const MAX_RUNNER_WIDTH = 110;
const MAX_RUNNER_HEIGHT = 84;
/** From the left edge of the screen to the animal: a part of the view, but not too far in on wide screens. */
const RUNNER_POSITION = 0.2;
const MAX_RUNNER_OFFSET = 260;

const byId = (id) => document.getElementById(id);

/** Draws a run: the animal, the obstacles and the town that scrolls by. Knows no rules and no controls. */
export class GameScene {
  #town;
  #reducedMotion;
  /** The visible part of the SVG: its left edge and width. */
  #view = { left: 0, width: 800 };
  #runnerX = 0;
  /** The elements of the obstacles on display. */
  #obstacleElements = new Map();

  /**
   * @param {object} options
   * @param {import('../scenery/town.js').Town} options.town scrolls by while the animal runs
   * @param {boolean} options.reducedMotion keeps the town still; only the obstacles move
   */
  constructor({ town, reducedMotion }) {
    this.#town = town;
    this.#reducedMotion = reducedMotion;
  }

  /** How far one sees from the animal to both sides, for `Run.advance()`. */
  get sight() {
    const behind = this.#runnerX - this.#view.left;
    return { behind, ahead: this.#view.width - behind };
  }

  /** The animal on display, as a name from device/animal-voices.js. */
  get voice() {
    return byId('game-runner').querySelector('[data-toy]').dataset.toy;
  }

  /** Needed at the start and whenever the window changes. The town is scaled by height, so narrow screens show less. */
  fitToWindow() {
    const { width, height } = byId('town').viewBox.baseVal;
    const visibleWidth = (innerWidth / byId('town').clientHeight) * height;
    this.#view = { left: (width - visibleWidth) / 2, width: visibleWidth };
    this.#runnerX = this.#view.left + Math.min(visibleWidth * RUNNER_POSITION, MAX_RUNNER_OFFSET);
    if (!this.#reducedMotion) this.#town.startScrolling(this.#view);
  }

  /** Scales every animal to the same size, with its feet on the path. Hidden drawings have no size. */
  showRunner(country) {
    const drawing = byId('game-drawing');
    drawing.innerHTML = runners[country]; // Safe: the markup is built from constants only.
    const { x, y, width, height } = drawing.getBBox();
    const scale = Math.min(MAX_RUNNER_WIDTH / width, MAX_RUNNER_HEIGHT / height);
    drawing.setAttribute('transform', `scale(${scale}) translate(${-x - width / 2} ${-y - height})`);
  }

  /** @param {import('./run.js').Run} run */
  render(run) {
    this.#renderRunner(run);
    this.#renderObstacles(run);
    if (!this.#reducedMotion) this.#town.scrollTo(run.distance);
  }

  /** Gives the town back as it was. */
  leave() {
    this.#town.stopScrolling();
  }

  #renderRunner({ distance, height, isOnGround, isOver }) {
    const isTrotting = isOnGround && !isOver && !this.#reducedMotion;
    const bounce = isTrotting ? Math.abs(Math.sin(distance / 22)) * 5 : 0;
    const tilt = isTrotting ? Math.sin(distance / 22) * 3 : 0;
    const y = PATH_Y - height - bounce;
    byId('game-runner').setAttribute('transform', `translate(${this.#runnerX} ${y}) rotate(${tilt})`);
  }

  /** A new run has new obstacles, so this also clears those of the previous one. */
  #renderObstacles({ distance, obstacles: inSight }) {
    const layer = byId('game-obstacles');
    layer.setAttribute('transform', `translate(${this.#runnerX - distance} ${PATH_Y})`);
    const current = new Set(inSight);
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
}
