import { clockHandAngles } from '../countdown/time.js';

const CLOCK_CENTER = '400 200';

const clockMarkMarkup = (_, hour) => `<path d="M400 152v8" transform="rotate(${hour * 30} ${CLOCK_CENTER})"/>`;

/** The scenery below the sky, including the tower clock. What it shows comes from a design. */
export class Town {
  #hands;
  #reducedMotion;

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
   * @param {string} scene.scenery between the hills and the tower
   * @param {string} scene.tower the clock tower without its clock
   * @param {string} [scene.foreground] in front of the tower
   * @param {string} scene.ground a texture of index.html
   * @param {string} [scene.groundColor] paper by default
   */
  showScene({ scenery, tower, foreground = '', ground, groundColor = 'var(--paper)' }) {
    // innerHTML is safe here: the markup is built from constants only.
    document.getElementById('scenery').innerHTML = scenery;
    document.getElementById('tower-body').innerHTML = tower;
    document.getElementById('foreground').innerHTML = foreground;
    document.getElementById('ground').setAttribute('fill', groundColor);
    document.getElementById('ground-texture').setAttribute('fill', `url(#${ground})`);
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
