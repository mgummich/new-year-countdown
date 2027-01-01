import { clockHandAngles } from '../countdown/time.js';

const CLOCK_CENTER = '400 200';

/** Level, so that the animals of the game have a path to run on. */
const LEVEL_GROUND = 'M-3000 518H5000V610H-3000Z';

const clockMarkMarkup = (_, hour) => `<path d="M400 152v8" transform="rotate(${hour * 30} ${CLOCK_CENTER})"/>`;

/** The scenery below the sky, including the tower clock. What it shows comes from a design. Scrolls in the game. */
export class Town {
  #hands;
  #reducedMotion;
  /** The part of the scene that repeats while it scrolls: where it starts and how long it is. */
  #lap;
  /** The uneven ground of the scene at rest. */
  #groundPath = document.getElementById('ground').getAttribute('d');

  constructor({ reducedMotion = false } = {}) {
    this.#reducedMotion = reducedMotion;
    document.getElementById('clock-marks').innerHTML = Array.from({ length: 12 }, clockMarkMarkup).join('');
    this.#hands = {
      hour: document.getElementById('hour-hand'),
      minute: document.getElementById('minute-hand'),
      second: document.getElementById('second-hand'),
    };
  }

  /**
   * @param {object} scene all markup is in the coordinates of the page's SVG
   * @param {string} [scene.clouds] stay in place while the rest scrolls
   * @param {string} scene.scenery between the hills and the tower
   * @param {string} scene.tower the clock tower without its clock
   * @param {string} [scene.foreground] in front of the tower
   * @param {string} scene.ground a texture of index.html
   * @param {string} [scene.groundColor] paper by default
   * @param {{start: number, length: number}} scene.lap what to repeat in the game: both ends must look the same
   */
  showScene({ clouds = '', scenery, tower, foreground = '', ground, groundColor = 'var(--paper)', lap }) {
    this.#lap = lap;
    // innerHTML is safe here: the markup is built from constants only.
    document.getElementById('clouds').innerHTML = clouds;
    document.getElementById('scenery').innerHTML = scenery;
    document.getElementById('tower-body').innerHTML = tower;
    document.getElementById('foreground').innerHTML = foreground;
    // Not on the ground itself: its own colour would also win in the copy that shows the texture.
    document.getElementById('ground-color').setAttribute('fill', groundColor);
    document.getElementById('ground-texture').setAttribute('fill', `url(#${ground})`);
  }

  /**
   * Lines up enough copies of the scene to fill the view at every distance. Call it again when the view changes.
   * @param {{left: number, width: number}} view the visible part of the SVG
   */
  startScrolling({ left, width }) {
    this.stopScrolling();
    const { start, length } = this.#lap;
    const clip = document.querySelector('#lap rect');
    clip.setAttribute('x', start);
    clip.setAttribute('width', length + 1); // Overlaps the next copy, or a hairline would show between them.
    document.getElementById('street-scene').setAttribute('clip-path', 'url(#lap)');
    document.getElementById('ground').setAttribute('d', LEVEL_GROUND);
    const first = Math.floor((left - start) / length);
    const last = Math.floor((left + width - start) / length) + 1;
    for (let index = first; index <= last; index++) {
      if (index === 0) continue; // The original.
      const copy = document.createElementNS('http://www.w3.org/2000/svg', 'use');
      copy.setAttribute('href', '#street-scene');
      copy.setAttribute('x', index * length);
      document.getElementById('street').append(copy);
    }
  }

  scrollTo(distance) {
    document.getElementById('street').setAttribute('transform', `translate(${-(distance % this.#lap.length)})`);
  }

  stopScrolling() {
    const street = document.getElementById('street');
    for (const copy of street.querySelectorAll(':scope > use')) copy.remove();
    street.removeAttribute('transform');
    document.getElementById('street-scene').removeAttribute('clip-path');
    document.getElementById('ground').setAttribute('d', this.#groundPath);
  }

  wobbleClock() {
    const turns = [0, -12, 10, -7, 4, 0].map((angle) => `rotate(${angle}deg)`);
    this.#animate(document.getElementById('tower-clock'), turns, 900);
  }

  winkMoon() {
    const blink = [1, 0.1, 0.1, 1].map((height) => `scaleY(${height})`);
    this.#animate(document.getElementById('moon-wink'), blink, 500);
  }

  /** @param {Element} figure part of a scene, marked with `data-toy` */
  hop(figure) {
    const jumps = [0, -26, 0, -12, 0].map((height) => `translateY(${height}px)`);
    this.#animate(figure, jumps, 700);
  }

  #animate(element, transform, duration) {
    if (!this.#reducedMotion) element.animate({ transform }, duration);
  }

  showTime(secondOfDay) {
    for (const [name, angle] of Object.entries(clockHandAngles(secondOfDay))) {
      this.#hands[name].setAttribute('transform', `rotate(${angle} ${CLOCK_CENTER})`);
    }
  }
}
