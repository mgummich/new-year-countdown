/** Path data of basic shapes, shared by both designs. */

export const box = (x, y, width, height) => `M${x} ${y}h${width}v${height}h${-width}Z`;
export const disc = (x, y, radius) =>
  `M${x - radius} ${y}a${radius} ${radius} 0 1 0 ${radius * 2} 0a${radius} ${radius} 0 1 0 ${-radius * 2} 0Z`;
export const dome = (x, y, radius) => `M${x - radius} ${y}a${radius} ${radius} 0 0 1 ${radius * 2} 0Z`;
/** Door or window with a round top; `y` is its bottom. */
export const arch = (x, y, width, height) =>
  `M${x - width / 2} ${y}v${width / 2 - height}a${width / 2} ${width / 2} 0 0 1 ${width} 0v${height - width / 2}Z`;
/** The same drawing at several places. */
export const repeat = (positions, draw) => positions.map(draw).join('');
