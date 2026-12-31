import { clockHandAngles } from '../countdown/time.js';
import { officeBlock, palms, village, villageTower } from './landmarks.js';

const CLOCK_CENTER = '400 200';
/** Scenery repeats to both sides, because wide screens show more than the 800 units in the middle. */
const VILLAGE_OFFSETS = [-1520, -760, 0, 760, 1520];
const BACKDROP_POSITIONS = Array.from({ length: 46 }, (_, index) => -1200 + index * 70);

const clockMarkMarkup = (_, hour) => `<path d="M400 152v8" transform="rotate(${hour * 30} ${CLOCK_CENTER})"/>`;

const villageMarkup = VILLAGE_OFFSETS.map((offset) => `<g transform="translate(${offset})">${village}</g>`).join('');

const BACKDROPS = {
  /** Uneven heights without randomness, so that a city always looks the same. */
  skyline: (x, index) => officeBlock(x, 400 + ((index * 53) % 9) * 11),
  palms: (x, index) => (index % 3 === 0 ? `<g transform="translate(${x} 530)" opacity="0.4">${palms}</g>` : ''),
};

const cityMarkup = ({ backdrop, landmarks: [left, right] }) => `
  ${BACKDROP_POSITIONS.map(BACKDROPS[backdrop]).join('')}
  <g transform="translate(242 522)">${left}</g>
  <g transform="translate(562 536)">${right}</g>`;

/** The scenery below the sky, including the tower clock: a village, or a city from cities.js. */
export class Town {
  #hands;

  constructor() {
    document.getElementById('clock-marks').innerHTML = Array.from({ length: 12 }, clockMarkMarkup).join('');
    this.#hands = {
      hour: document.getElementById('hour-hand'),
      minute: document.getElementById('minute-hand'),
      second: document.getElementById('second-hand'),
    };
  }

  /** @param {object|null} city an entry of cities.js, or null for the village */
  showPlace(city) {
    // innerHTML is safe here: the markup is built from constants only.
    document.getElementById('scenery').innerHTML = city ? cityMarkup(city) : villageMarkup;
    document.getElementById('tower-body').innerHTML = city ? city.tower : villageTower;
    document.getElementById('ground-texture').setAttribute('fill', `url(#${city?.ground ?? 'snow'})`);
  }

  showTime(secondOfDay) {
    for (const [name, angle] of Object.entries(clockHandAngles(secondOfDay))) {
      this.#hands[name].setAttribute('transform', `rotate(${angle} ${CLOCK_CENTER})`);
    }
  }
}
