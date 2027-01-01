import { drawPrint } from './print.js';

/**
 * The looks of the site. `draw` makes the scene of a place for Town.showScene(); `skyColors` are for the
 * canvas, which cannot read the colours in style.css. Everything else follows `data-design` in style.css.
 */
const PRINT = {
  draw: drawPrint,
  skyColors: { paper: '#faf6ea', ink: '#c8321f', star: '#c8321f', sparks: ['#c8321f', '#e0503c', '#e8705d'] },
};

const LOADERS = {
  print: async () => PRINT,
  doodle: async () => ({
    draw: (await import('./doodle/scenes.js')).drawDoodle,
    skyColors: {
      paper: '#fffefa',
      ink: '#221e1d',
      star: '#eeb33f',
      sparks: ['#e25b50', '#eeb33f', '#4a6fa5', '#558d7f', '#a691c9'],
    },
  }),
};

export const DEFAULT_DESIGN = 'print';

/** Drawings load on demand. Returns null for unknown designs and when loading fails. */
export async function loadDesign(name) {
  if (!Object.hasOwn(LOADERS, name)) return null;
  try {
    return await LOADERS[name]();
  } catch (error) {
    console.warn(`Design "${name}" not loaded:`, error);
    return null;
  }
}
