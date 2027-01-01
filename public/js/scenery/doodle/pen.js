/** A felt-tip pen and its colours: exact shapes go in, hand-drawn ones come out. */

export const RED = '#e25b50';
export const DARK_RED = '#b04540';
export const ORANGE = '#ee9a4d';
export const YELLOW = '#f6c978';
export const GOLD = '#eeb33f';
export const SAND = '#ecd2a0';
export const PEACH = '#f9d9c8';
export const PINK = '#f2a7b5';
export const PURPLE = '#a691c9';
export const BLUE = '#86aee0';
export const DARK_BLUE = '#4a6fa5';
export const PALE_BLUE = '#cfe2f3';
export const TEAL = '#6fbfb4';
export const GREEN = '#558d7f';
export const LIGHT_GREEN = '#a9c98b';
export const BROWN = '#8a6238';
export const GREY = '#c0cdcd';
export const DARK_GREY = '#8b9a9d';
export const WHITE = '#fffdf7';
export const BLACK = '#37302f';

const CORNER_SHIFT = 0.8;
const MAX_BOW = 2.4;
const SHORT_LINE = 14;

/** Between -1 and 1. Depends on the position only, so that shapes sharing a corner still meet there. */
function noise(x, y, seed) {
  const value = Math.sin(Math.round(x * 10) * 12.9898 + Math.round(y * 10) * 78.233 + seed * 37.719) * 43758.5453;
  return (value - Math.floor(value)) * 2 - 1;
}

const round = (number) => Math.round(number * 10) / 10;
const shifted = (x, y) => [x + noise(x, y, 1) * CORNER_SHIFT, y + noise(x, y, 2) * CORNER_SHIFT];
const point = (x, y) => shifted(x, y).map(round).join(' ');

/** A straight line becomes a slight bow. */
function line(fromX, fromY, toX, toY) {
  const length = Math.hypot(toX - fromX, toY - fromY);
  if (length < SHORT_LINE) return `L${point(toX, toY)}`;
  const middleX = (fromX + toX) / 2;
  const middleY = (fromY + toY) / 2;
  const bow = (noise(middleX, middleY, 3) * Math.min(length * 0.03, MAX_BOW)) / length;
  return `Q${round(middleX + (toY - fromY) * bow)} ${round(middleY + (fromX - toX) * bow)} ${point(toX, toY)}`;
}

/** Numbers per command; all but the arc take pairs of coordinates. */
const ARGUMENT_COUNT = { M: 2, L: 2, H: 1, V: 1, Q: 4, T: 2, C: 6, A: 7, Z: 0 };

/** Redraws path data with an unsteady hand. Write out every number: `a5 5 0 0 1 9 9`, not `a5 5 0 019 9`. */
export function wobble(path) {
  let x = 0;
  let y = 0;
  let start = [0, 0];
  let result = '';
  for (const [, letter, text] of path.matchAll(/([a-z])([^a-z]*)/gi)) {
    const command = letter.toUpperCase();
    const isRelative = letter !== command;
    const numbers = (text.match(/-?(?:\d+\.?\d*|\.\d+)/g) ?? []).map(Number);
    const size = ARGUMENT_COUNT[command];
    for (let index = 0; index === 0 || index < numbers.length; index += size || 1) {
      const values = numbers.slice(index, index + size);
      const [offsetX, offsetY] = isRelative ? [x, y] : [0, 0];
      let [toX, toY] = [offsetX + values.at(-2), offsetY + values.at(-1)];
      if (command === 'H') [toX, toY] = [offsetX + values[0], y];
      if (command === 'V') [toX, toY] = [x, offsetY + values[0]];
      if (command === 'Z') [toX, toY] = start;

      if (command === 'M') {
        result += `M${point(toX, toY)}`;
        start = [toX, toY];
      } else if ('LHV'.includes(command)) result += line(x, y, toX, toY);
      else if (command === 'Z') result += `${line(x, y, toX, toY)}Z`;
      else {
        const controls =
          command === 'A'
            ? values.slice(0, 5)
            : values.slice(0, -2).map((value, i) => round(value + (i % 2 === 0 ? offsetX : offsetY)));
        result += command + [...controls, point(toX, toY)].join(' ');
      }
      [x, y] = [toX, toY];
    }
  }
  return result;
}

/** A coloured shape with an outline, which comes from the page's SVG. */
export const paint = (color, path) => `<path d="${wobble(path)}" fill="${color}"/>`;
/** A colour without an outline, for shade and patterns. */
export const tint = (color, path) => `<path d="${wobble(path)}" fill="${color}" stroke="none"/>`;
/** Lines only. */
export const pen = (path, width = 2.2, color = 'currentColor') =>
  `<path d="${wobble(path)}" fill="none" stroke="${color === 'currentColor' ? 'var(--ink)' : color}" stroke-width="${width}"/>`;

/** The outline's width, as in style.css. */
const OUTLINE = 3.6;
/** Outlines keep their width when a drawing is scaled; pen lines scale with it. */
export const place = (x, y, drawing, scale = 1) => {
  const size = scale === 1 ? '' : ` scale(${scale})" stroke-width="${round(OUTLINE / scale)}`;
  return `<g transform="translate(${x} ${y})${size}">${drawing}</g>`;
};
/**
 * Hops when tapped and is heard with a voice from device/animal-voices.js. A group of its own, because
 * hopping replaces any other transform.
 */
export const toy = (voice, drawing) => `<g data-toy="${voice}">${drawing}</g>`;
export const mirror = (drawing) => `<g transform="scale(-1 1)">${drawing}</g>`;

/** Capital letters as strokes on a grid 10 wide and 14 high, for the few words that belong to a landmark. */
const LETTERS = {
  A: 'M0 14L5 0L10 14M2 9H8',
  D: 'M0 0V14Q10 14 10 7T0 0',
  H: 'M0 0V14M10 0V14M0 7H10',
  I: 'M5 0V14',
  L: 'M0 0V14H9',
  O: 'M5 0Q0 0 0 7T5 14T10 7T5 0',
  T: 'M0 0H10M5 0V14',
  W: 'M0 0L2 14L5 5L8 14L10 0',
  X: 'M0 0L10 14M10 0L0 14',
  Y: 'M0 0L5 7L10 0M5 7V14',
};
export const lettering = (word, x, y, scale, width = 2.4, color = undefined) =>
  [...word]
    .map((letter, index) => place(x + index * 14 * scale, y, pen(LETTERS[letter], width, color), scale))
    .join('');
