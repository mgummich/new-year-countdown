import { clockHandAngles } from './time.js';

const CLOCK_CENTER = '400 200';
const TREES = [
  [40, 430],
  [110, 450],
  [285, 440],
  [520, 440],
  [700, 430],
  [765, 450],
];
const HOUSES = [
  { x: 60, y: 430, width: 110, color: '#e0785a' },
  { x: 190, y: 455, width: 110, color: '#3aa3a0' },
  { x: 500, y: 450, width: 110, color: '#e9a13f' },
  { x: 640, y: 425, width: 120, color: '#c95375' },
];

const treeMarkup = ([x, y]) => `
  <path d="M${x} ${y - 90}l38 110h-76Z" fill="#0a454f"/>
  <path d="M${x} ${y - 90}l14 40q-14 10-28 0Z" fill="#f3fbfa"/>`;

const houseMarkup = ({ x, y, width, color }) => `
  <path d="M${x} ${y}h${width}v150h${-width}Z" fill="${color}"/>
  <path d="M${x + width * 0.7} ${y}h${width * 0.3}v150h${-width * 0.3}Z" fill="#0003"/>
  <path d="M${x - 12} ${y + 4}L${x + width / 2} ${y - 58}L${x + width + 12} ${y + 4}Z" fill="#f3fbfa"/>
  <path d="M${x + 18} ${y + 24}h24v28h-24ZM${x + width - 44} ${y + 24}h24v28h-24Z" fill="#ffe08a"/>`;

const clockMarkMarkup = (_, hour) =>
  `<path d="M400 152v8" transform="rotate(${hour * 30} ${CLOCK_CENTER})"/>`;

/** The village below the sky, including the tower clock. */
export class Town {
  #hands;

  constructor() {
    // innerHTML is safe here: the markup is built from the constants above only.
    document.getElementById('trees').innerHTML = TREES.map(treeMarkup).join('');
    document.getElementById('houses').innerHTML = HOUSES.map(houseMarkup).join('');
    document.getElementById('clock-marks').innerHTML = Array.from({ length: 12 }, clockMarkMarkup).join('');
    this.#hands = {
      hour: document.getElementById('hour-hand'),
      minute: document.getElementById('minute-hand'),
      second: document.getElementById('second-hand'),
    };
  }

  showTime(secondOfDay) {
    for (const [name, angle] of Object.entries(clockHandAngles(secondOfDay))) {
      this.#hands[name].setAttribute('transform', `rotate(${angle} ${CLOCK_CENTER})`);
    }
  }
}
