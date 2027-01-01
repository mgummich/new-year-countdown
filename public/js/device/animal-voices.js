/**
 * What is heard when children tap a figure in the doodle; `toy()` in scenery/doodle/pen.js names the voice.
 *
 * - `calls`: notes one after another, each as [from, to, seconds]: it glides between two pitches in hertz and fades
 * - `wave`: the timbre, from a soft 'sine' to a rough 'sawtooth'
 * - `loudness`: balances the voices; rough and high ones carry further
 */
const repeat = (times, ...calls) => Array.from({ length: times }, () => calls).flat();

export const ANIMAL_VOICES = {
  /** For figures without a well-known call. */
  boing: {
    wave: 'sine',
    loudness: 0.2,
    calls: [
      [330, 330, 0.1],
      [494, 494, 0.1],
      [659, 659, 0.14],
    ],
  },
  bat: { wave: 'sine', loudness: 0.2, calls: repeat(4, [3200, 2400, 0.06]) },
  bear: { wave: 'sawtooth', loudness: 0.3, calls: [[170, 100, 0.7]] },
  camel: {
    wave: 'sawtooth',
    loudness: 0.16,
    calls: [
      [160, 240, 0.3],
      [240, 130, 0.5],
    ],
  },
  cat: {
    wave: 'triangle',
    loudness: 0.25,
    calls: [
      [600, 950, 0.18],
      [950, 500, 0.45],
    ],
  },
  dolphin: { wave: 'sine', loudness: 0.18, calls: repeat(3, [2000, 3400, 0.08], [3400, 2200, 0.08]) },
  elephant: {
    wave: 'sawtooth',
    loudness: 0.14,
    calls: [
      [400, 900, 0.2],
      [900, 700, 0.6],
    ],
  },
  /** The coquí is named after its call: a low "co" and a high "quí". */
  frog: {
    wave: 'sine',
    loudness: 0.16,
    calls: [
      [1160, 1160, 0.12],
      [2000, 2300, 0.3],
    ],
  },
  husky: {
    wave: 'triangle',
    loudness: 0.18,
    calls: [
      [400, 800, 0.35],
      [800, 450, 0.8],
    ],
  },
  ibis: { wave: 'sawtooth', loudness: 0.22, calls: repeat(2, [420, 330, 0.2]) },
  kiwi: { wave: 'sine', loudness: 0.14, calls: repeat(2, [1200, 2200, 0.3]) },
  koala: { wave: 'sawtooth', loudness: 0.24, calls: repeat(3, [150, 110, 0.2]) },
  lion: { wave: 'sawtooth', loudness: 0.3, calls: [[220, 90, 1.1]] },
  moose: {
    wave: 'sawtooth',
    loudness: 0.16,
    calls: [
      [180, 260, 0.25],
      [260, 140, 0.6],
    ],
  },
  owl: {
    wave: 'sine',
    loudness: 0.16,
    calls: [
      [420, 380, 0.25],
      [400, 340, 0.6],
    ],
  },
  /** Short notes in quick succession make the tremble in "baa". */
  sheep: { wave: 'sawtooth', loudness: 0.26, calls: repeat(7, [420, 380, 0.08]) },
  whale: {
    wave: 'sine',
    loudness: 0.14,
    calls: [
      [300, 520, 0.7],
      [520, 240, 1],
    ],
  },
  zebra: { wave: 'triangle', loudness: 0.22, calls: repeat(3, [700, 1000, 0.09], [900, 500, 0.12]) },
};
