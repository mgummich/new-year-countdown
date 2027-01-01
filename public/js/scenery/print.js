import { cities } from './cities.js';
import { officeBlock, palms, village, villageTower } from './landmarks.js';

/** Scenery repeats to both sides, because wide screens show more than the 800 units in the middle. */
const VILLAGE_OFFSETS = [-1520, -760, 0, 760, 1520];
const BACKDROP_POSITIONS = Array.from({ length: 46 }, (_, index) => -1200 + index * 70);

/** Multiples of the distances above, so that the ends match: of 760, and of 70 after all 9 heights. */
const VILLAGE_LAP = { start: -740, length: 2280 };
const CITY_LAP = { start: -860, length: 2520 };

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

/** The scene of a time zone from cities.js, or of the village for null, drawn with a single ink. */
export function drawPrint(timeZone) {
  if (timeZone === null) return { scenery: villageMarkup, tower: villageTower, ground: 'snow', lap: VILLAGE_LAP };
  const city = cities[timeZone];
  return { scenery: cityMarkup(city), tower: city.tower, ground: city.ground, lap: CITY_LAP };
}
