/**
 * The sets of fireworks that take turns during a celebration.
 *
 * A formation returns the rockets of one volley: `x` and `y` of the burst as parts of the window, `fromX`
 * for where the rocket starts (below the burst by default) and `delay` in seconds.
 */
const between = (random, min, max) => min + random() * (max - min);

const FORMATIONS = {
  single: (random) => [{ x: between(random, 0.12, 0.88), y: between(random, 0.1, 0.48), delay: 0 }],
  /** Pictures need free sky: beside the tower and below the large year. */
  beside: (random) => [
    {
      x: random() < 0.5 ? between(random, 0.18, 0.25) : between(random, 0.75, 0.82),
      y: between(random, 0.4, 0.56),
      delay: 0,
    },
  ],
  bothSides: (random) => {
    const y = between(random, 0.42, 0.54);
    return [0.2, 0.8].map((x, index) => ({ x, y, delay: index * 0.3 }));
  },
  /** Left and right at the same time. */
  pair: (random) => {
    const x = between(random, 0.14, 0.34);
    const y = between(random, 0.14, 0.42);
    return [x, 1 - x].map((side) => ({ x: side, y, delay: 0 }));
  },
  /** One after another across the sky, from either side. */
  wave: (random) => {
    const positions = [0.14, 0.32, 0.5, 0.68, 0.86];
    if (random() < 0.5) positions.reverse();
    return positions.map((x, index) => ({ x, y: 0.34 - 0.16 * Math.sin(Math.PI * x), delay: index * 0.28 }));
  },
  /** Spreads out from the foot of the tower. */
  fan: () =>
    [0.14, 0.34, 0.66, 0.86].map((x) => ({
      x,
      y: 0.16 + Math.abs(x - 0.5) * 0.5,
      fromX: 0.5,
      delay: Math.abs(x - 0.5) * 0.5,
    })),
};

/** `pause` is the time between two volleys, in seconds. */
export const SHOWS = [
  { name: 'classic', kinds: ['peony', 'saturn', 'willow'], formations: [FORMATIONS.single], pause: [0.45, 1.05] },
  {
    name: 'pictures',
    kinds: ['heart', 'star', 'smiley'],
    formations: [FORMATIONS.beside, FORMATIONS.bothSides],
    pause: [1.1, 1.7],
  },
  { name: 'golden rain', kinds: ['willow'], formations: [FORMATIONS.wave, FORMATIONS.pair], pause: [2, 2.6] },
  {
    name: 'garden',
    kinds: ['flower', 'palm'],
    formations: [FORMATIONS.bothSides, FORMATIONS.single],
    pause: [0.9, 1.5],
  },
  {
    name: 'sparkle',
    kinds: ['crossette', 'glitter', 'spiral'],
    formations: [FORMATIONS.fan, FORMATIONS.beside],
    pause: [1.1, 1.7],
  },
];

export const SHOW_DURATION_S = 12;
