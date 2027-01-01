/**
 * The kinds of fireworks as plain data, without drawing.
 *
 * `sparks()` says where each spark would come to rest, in radii of the burst; `tone` 0 and 1 are its two
 * colours. All sparks of a burst share the rest:
 * - `life` in seconds, `drag` (higher: stops sooner) and `gravity` in radii per second squared
 * - `width` of the spark in pixels and `trail`, how many seconds its tail reaches back
 * - `size` of the burst, relative to others
 * - `gold`: uses the colour of the stars
 * - `sound`: its name in device/firework-sounds.js
 * - `splitsInto`: a kind of fragment that every spark turns into at the end of its life
 */

const FULL_CIRCLE = Math.PI * 2;

const direction = (angle, distance = 1, tone = 0) => ({
  dx: Math.cos(angle) * distance,
  dy: Math.sin(angle) * distance,
  tone,
});
const circle = (count, distance, tone, turn = 0) =>
  Array.from({ length: count }, (_, index) => direction(turn + (index / count) * FULL_CIRCLE, distance, tone));
/** Points on a closed line, given by its corners. */
const alongCorners = (corners, pointsPerSide, tone) =>
  corners.flatMap(([x, y], index) => {
    const [nextX, nextY] = corners[(index + 1) % corners.length];
    return Array.from({ length: pointsPerSide }, (_, step) => {
      const part = step / pointsPerSide;
      return { dx: x + (nextX - x) * part, dy: y + (nextY - y) * part, tone };
    });
  });

const HEART_CORNERS = Array.from({ length: 200 }, (_, index) => {
  const angle = (index / 200) * FULL_CIRCLE;
  const height = 13 * Math.cos(angle) - 5 * Math.cos(2 * angle) - 2 * Math.cos(3 * angle) - Math.cos(4 * angle);
  return [(16 * Math.sin(angle) ** 3) / 17, -height / 17];
});
/** Evenly spaced, unlike the corners, which crowd at the tip. */
const heart = (count, scale, tone) => {
  const lengths = HEART_CORNERS.map(([x, y], index) => {
    const [nextX, nextY] = HEART_CORNERS[(index + 1) % HEART_CORNERS.length];
    return Math.hypot(nextX - x, nextY - y);
  });
  const spacing = lengths.reduce((sum, length) => sum + length, 0) / count;
  const sparks = [];
  let sinceLastSpark = spacing;
  HEART_CORNERS.forEach(([x, y], index) => {
    if (sinceLastSpark >= spacing) {
      sparks.push({ dx: x * scale, dy: y * scale, tone });
      sinceLastSpark -= spacing;
    }
    sinceLastSpark += lengths[index];
  });
  return sparks;
};
/** Tilts a shape a little, so that no two look the same. */
const tilted = (sparks, random, maxAngle = 0.25) => {
  const angle = (random() * 2 - 1) * maxAngle;
  const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
  return sparks.map(({ dx, dy, tone }) => ({ dx: dx * cos - dy * sin, dy: dx * sin + dy * cos, tone }));
};

/** Pictures hold their shape: hardly any gravity, short tails. */
const PICTURE = { life: 2.3, drag: 3.2, gravity: 0.1, width: 6.5, trail: 0.16, size: 0.9, sound: 'chime' };

export const BURSTS = {
  /** The classic ball. */
  peony: {
    sound: 'bang',
    life: 1.9,
    drag: 2.2,
    gravity: 0.32,
    width: 4.5,
    trail: 0.22,
    size: 1.1,
    sparks: (random) => [
      ...circle(30, 1, 0, random()),
      ...circle(20, 0.68, 1, random()),
      ...circle(10, 0.36, 0, random()),
    ],
  },
  /** A tilted ring around a small ball, like Saturn. */
  saturn: {
    sound: 'bang',
    life: 2,
    drag: 2.6,
    gravity: 0.2,
    width: 4.5,
    trail: 0.18,
    size: 1.15,
    sparks: (random) => [
      ...circle(16, 0.42, 1, random()),
      ...circle(8, 0.2, 1, random()),
      ...tilted(
        circle(36, 1, 0).map((spark) => ({ ...spark, dy: spark.dy * 0.3 })),
        random,
        0.6,
      ),
    ],
  },
  /** Long golden branches that hang down. */
  willow: {
    sound: 'boom',
    life: 3.4,
    drag: 1.7,
    gravity: 0.62,
    width: 3.5,
    trail: 0.95,
    size: 1.15,
    gold: true,
    sparks: (random) => [...circle(22, 1, 0, random()), ...circle(14, 0.6, 0, random())],
  },
  /** A few thick fronds. */
  palm: {
    sound: 'boom',
    life: 2.3,
    drag: 2.1,
    gravity: 0.5,
    width: 9,
    trail: 0.6,
    size: 1.15,
    sparks: (random) => [...circle(9, 1, 0, random()), ...circle(5, 0.5, 1, random())],
  },
  /** Five petals around a centre. */
  flower: {
    ...PICTURE,
    sparks: (random) =>
      tilted(
        [
          ...Array.from({ length: 50 }, (_, index) => {
            const angle = (index / 50) * FULL_CIRCLE;
            return direction(angle, 0.45 + 0.55 * Math.abs(Math.sin(angle * 2.5)), 0);
          }),
          ...circle(8, 0.2, 1),
        ],
        random,
        Math.PI,
      ),
  },
  heart: {
    ...PICTURE,
    sparks: (random) => tilted([...heart(34, 1, 0), ...heart(18, 0.55, 1)], random),
  },
  star: {
    ...PICTURE,
    sparks: (random) => {
      const corners = Array.from({ length: 10 }, (_, index) => {
        const { dx, dy } = direction((index / 10) * FULL_CIRCLE - Math.PI / 2, index % 2 === 0 ? 1 : 0.42);
        return [dx, dy];
      });
      return tilted([...alongCorners(corners, 5, 0), ...circle(8, 0.18, 1)], random);
    },
  },
  smiley: {
    ...PICTURE,
    life: 2.6,
    sparks: (random) =>
      tilted(
        [
          ...circle(34, 1, 0),
          ...[-0.34, 0.34].flatMap((x) =>
            circle(4, 0.08, 1).map((spark) => ({ ...spark, dx: spark.dx + x, dy: spark.dy - 0.28 })),
          ),
          ...Array.from({ length: 11 }, (_, index) => direction(Math.PI * (0.14 + 0.072 * index), 0.58, 1)),
        ],
        random,
        0.2,
      ),
  },
  /** Two arms that turn around each other. */
  spiral: {
    sound: 'swirl',
    life: 2.1,
    drag: 2.8,
    gravity: 0.12,
    width: 5,
    trail: 0.2,
    size: 1.05,
    sparks: (random) => {
      const turn = random() * FULL_CIRCLE;
      return [0, 1].flatMap((arm) =>
        Array.from({ length: 26 }, (_, index) => {
          const part = (index + 2) / 27;
          return direction(turn + arm * Math.PI + part * 5, part, arm);
        }),
      );
    },
  },
  /** Every spark ends in a cross. */
  crossette: {
    sound: 'bang',
    life: 0.85,
    drag: 1.9,
    gravity: 0.2,
    width: 5,
    trail: 0.3,
    size: 1,
    splitsInto: 'cross',
    sparks: (random) => [...circle(11, 0.9, 0, random()), ...circle(5, 0.42, 1, random())],
  },
  /** Every spark ends in tiny twinkling stars. */
  glitter: {
    sound: 'bang',
    life: 1,
    drag: 2.4,
    gravity: 0.3,
    width: 3.5,
    trail: 0.25,
    size: 1.1,
    splitsInto: 'twinkle',
    sparks: (random) =>
      Array.from({ length: 34 }, () => direction(random() * FULL_CIRCLE, 0.3 + 0.7 * Math.sqrt(random()), 0)),
  },
};

/** Little stars for a tap during the countdown. Not in BURSTS, because no show uses them. */
export const TAP_STARS = {
  life: 1.1,
  drag: 3,
  gravity: 0.5,
  width: 9,
  trail: 0,
  size: 0.45,
  sparks: (random) => [...circle(8, 1, 0, random()), ...circle(5, 0.5, 1, random())],
};

/** What sparks split into; their radii are smaller than those of a burst. */
export const FRAGMENTS = {
  cross: {
    sound: 'crackle',
    life: 0.9,
    drag: 3,
    gravity: 0.5,
    width: 4,
    trail: 0.22,
    size: 0.34,
    sparks: () => circle(4, 1, 1, Math.PI / 4),
  },
  twinkle: {
    sound: 'crackle',
    life: 1.3,
    drag: 2.5,
    gravity: 0.9,
    width: 6,
    trail: 0,
    size: 0.22,
    gold: true,
    sparks: (random) => Array.from({ length: 3 }, () => direction(random() * FULL_CIRCLE, 0.4 + random() * 0.6, 0)),
  },
};

/**
 * Where a spark is at some age. Calculated from the start instead of step by step, so the picture does not
 * depend on the frame rate, and a tail is simply where the spark was a moment ago.
 */
export function sparkAt({ x, y, dx, dy, radius, drag, gravity }, age) {
  const travelled = 1 - Math.exp(-drag * age);
  const fallen = (gravity / drag) * (age - travelled / drag);
  return { x: x + dx * radius * travelled, y: y + (dy * travelled + fallen) * radius };
}
