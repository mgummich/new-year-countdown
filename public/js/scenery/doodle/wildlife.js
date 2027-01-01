/** Animals that only run in the game. Like those in creatures.js, they stand on the origin and look to the right. */
import { disc, repeat } from '../shapes.js';
import { eye, legs } from './creatures.js';
import {
  BLACK,
  BROWN,
  DARK_BLUE,
  DARK_GREY,
  DARK_RED,
  GOLD,
  GREEN,
  GREY,
  ORANGE,
  PEACH,
  PINK,
  paint,
  pen,
  RED,
  SAND,
  TEAL,
  tint,
  toy,
  WHITE,
} from './pen.js';

const birdLegs = (color, height = 26) => pen(`M-8 ${-height}V0h11M8 ${-height}V0h11`, 4, color);
const spots = (color, positions) =>
  tint(
    color,
    repeat(positions, ([x, y, radius]) => disc(x, y, radius)),
  );

// --- Birds ---
export const magpie = toy(
  'ibis',
  birdLegs(BLACK) +
    paint(DARK_BLUE, 'M-22 -50L-82 -66L-86 -54L-24 -34Z') +
    paint(WHITE, 'M-34 -46Q-26 -22 4 -22Q32 -24 32 -52L10 -66Z') +
    paint(BLACK, 'M10 -46Q6 -92 34 -94Q56 -92 52 -70Q48 -52 30 -46Z') +
    paint(BLACK, 'M50 -82L74 -74L50 -68Z') +
    paint(DARK_BLUE, 'M14 -60Q-16 -74 -40 -46Q-14 -32 14 -44Z') +
    tint(WHITE, disc(40, -80, 4.5)) +
    eye(41, -80),
);

const PEACOCK_EYES = [
  [-66, -48],
  [-62, -76],
  [-42, -98],
  [-14, -100],
];
const peacockEyes = (color, radius) =>
  spots(
    color,
    PEACOCK_EYES.map((position) => [...position, radius]),
  );
export const peacock = toy(
  'ibis',
  paint(
    GREEN,
    'M0 -34Q-50 -12 -76 -34Q-92 -52 -78 -70Q-84 -94 -60 -100Q-50 -122 -28 -114Q-8 -122 4 -104Q16 -70 0 -34Z',
  ) +
    pen('M-4 -38L-66 -48M-4 -42L-62 -76M-4 -46L-42 -98M-2 -48L-14 -100') +
    peacockEyes(GOLD, 10) +
    peacockEyes(BLACK, 5) +
    birdLegs(BROWN) +
    paint(
      DARK_BLUE,
      'M-26 -38Q-18 -58 10 -58Q18 -72 16 -94Q18 -108 32 -106Q44 -104 42 -90Q40 -40 20 -26Q-10 -18 -26 -38Z',
    ) +
    paint(GOLD, 'M41 -98L56 -90L41 -87Z') +
    pen('M26 -106L20 -120M28 -106V-122M30 -106L37 -119') +
    spots(TEAL, [
      [20, -121, 3.5],
      [28, -124, 3.5],
      [38, -120, 3.5],
    ]) +
    tint(WHITE, disc(32, -95, 5)) +
    eye(33, -95),
);

export const stork = toy(
  'boing',
  birdLegs(RED, 48) +
    paint(BLACK, 'M-14 -72L-62 -52L-54 -44L-10 -46Z') +
    paint(
      WHITE,
      'M-38 -60Q-20 -84 8 -78Q18 -90 18 -108Q20 -124 34 -124Q48 -122 46 -108Q42 -94 36 -84Q34 -50 8 -44Q-22 -40 -38 -60Z',
    ) +
    paint(RED, 'M45 -115L88 -102L45 -103Z') +
    pen('M-28 -62Q-8 -48 12 -62') +
    eye(35, -112),
);

export const rooster = toy(
  'boing',
  paint(GREEN, 'M-20 -44Q-36 -104 -62 -94Q-84 -84 -80 -52Q-70 -72 -58 -66Q-52 -40 -20 -32Z') +
    paint(TEAL, 'M-20 -40Q-52 -84 -70 -66Q-76 -44 -66 -34Q-60 -52 -48 -44Q-38 -28 -18 -28Z') +
    birdLegs(GOLD) +
    paint(RED, 'M12 -98Q8 -118 20 -112Q24 -126 32 -114Q42 -122 42 -108Q48 -102 40 -96Z') +
    paint(
      ORANGE,
      'M-32 -42Q-18 -58 2 -60Q12 -76 12 -92Q16 -104 30 -102Q44 -100 42 -86Q46 -40 22 -26Q-16 -14 -32 -42Z',
    ) +
    paint(DARK_RED, 'M-22 -44Q-4 -58 14 -46Q4 -28 -14 -32Z') +
    paint(GOLD, 'M42 -94L60 -86L42 -81Z') +
    paint(RED, 'M36 -80Q48 -78 42 -62Q32 -66 36 -80Z') +
    eye(31, -90),
);

export const toucan = toy(
  'ibis',
  birdLegs(DARK_GREY, 24) +
    paint(BLACK, 'M-26 -46L-66 -26L-58 -16L-16 -26Z') +
    paint(BLACK, 'M-34 -42Q-26 -70 -2 -78Q4 -102 28 -100Q48 -96 46 -74Q44 -24 8 -20Q-26 -20 -34 -42Z') +
    tint(WHITE, 'M20 -66Q40 -70 43 -66Q42 -48 28 -44Q16 -50 20 -66Z') +
    paint(ORANGE, 'M42 -94Q84 -108 100 -74Q100 -62 92 -58Q86 -74 44 -72Z') +
    tint(BLACK, 'M86 -88Q98 -82 99 -68Q98 -61 93 -60Q92 -74 86 -88Z') +
    pen('M46 -82Q74 -88 88 -74') +
    tint(WHITE, disc(32, -84, 7)) +
    eye(33, -84, 3.2),
);

export const baldEagle = toy(
  'ibis',
  birdLegs(GOLD, 22) +
    paint(WHITE, 'M-30 -40L-68 -26L-60 -14L-20 -22Z') +
    paint(BROWN, 'M-36 -40Q-30 -72 4 -78L36 -74Q42 -30 14 -20Q-22 -14 -36 -40Z') +
    pen('M16 -66Q-4 -40 -32 -34M4 -60q-4 8 -12 12M10 -46q-6 8 -16 12') +
    paint(WHITE, 'M-2 -72Q-6 -106 22 -108Q46 -106 42 -78L34 -68L26 -76L18 -66L10 -76Z') +
    paint(GOLD, 'M40 -96Q62 -98 62 -78L56 -72Q54 -82 41 -82Z') +
    pen('M22 -98L36 -92', 3.5) +
    eye(31, -88),
);

// --- Hunters ---
/** Cats with a long tail; `pattern` covers the body, but not the face. */
const bigCat = (color, tail, pattern) =>
  toy(
    'lion',
    pen(tail, 12) +
      pen(tail, 7, color) +
      legs(color, [-36, -22, 10, 24], 30, 11) +
      paint(
        color,
        'M-44 -26Q-50 -60 -18 -60H14L20 -84L30 -76H48L58 -84L62 -60Q62 -42 42 -38Q36 -22 26 -24Q-8 -16 -44 -26Z',
      ) +
      pattern +
      tint(WHITE, 'M28 -50Q40 -58 54 -50Q52 -40 41 -40Q30 -40 28 -50Z') +
      eye(33, -60) +
      eye(50, -60) +
      paint(BLACK, 'M38 -54h8l-4 5Z') +
      pen('M42 -49q-4 6 -9 2M42 -49q4 6 9 2', 2),
  );

export const tiger = bigCat(
  ORANGE,
  'M-42 -46Q-70 -46 -66 -76',
  pen(
    'M-34 -57L-30 -38M-20 -60L-18 -40M-6 -60V-42M8 -60L6 -42M36 -75V-67M42 -75V-65M48 -75V-67M21 -62L28 -59M62 -62L56 -59',
    4,
  ),
);

export const snowLeopard = bigCat(
  GREY,
  'M-42 -46Q-80 -40 -76 -72Q-74 -86 -62 -82',
  pen('M-34 -50h.1M-20 -53h.1M-26 -36h.1M-10 -43h.1M4 -53h.1M6 -36h.1M36 -71h.1M46 -71h.1', 8),
);

export const wolf = toy(
  'husky',
  paint(DARK_GREY, 'M-34 -50Q-64 -52 -78 -24Q-58 -20 -34 -32Z') +
    legs(DARK_GREY, [-30, -18, 14, 26], 32, 9) +
    paint(
      DARK_GREY,
      'M-40 -32Q-44 -58 -16 -58H10L22 -76L24 -98L36 -84L46 -96L50 -78L78 -64Q78 -54 62 -54L42 -50Q38 -30 28 -26Q-8 -22 -40 -32Z',
    ) +
    tint(WHITE, 'M46 -66L74 -61Q72 -56 60 -56L42 -52Q36 -36 26 -29Q24 -50 46 -66Z') +
    eye(48, -72) +
    tint(BLACK, disc(76, -62, 3.6)),
);

/** Indonesia's giant lizard. */
export const komodoDragon = toy(
  'boing',
  pen('M68 -36L86 -33M86 -33l8 -5M86 -33l8 4', 3, RED) +
    legs(DARK_GREY, [-30, 20], 22, 11) +
    paint(
      DARK_GREY,
      'M-32 -36Q-70 -36 -100 -8Q-64 -12 -38 -14Q-6 -8 24 -18Q36 -28 46 -28L70 -32Q74 -44 58 -50Q44 -56 32 -48Q4 -50 -32 -36Z',
    ) +
    legs(GREY, [-42, 32], 24, 11) +
    pen('M-44 -30l6 6M-28 -34l6 6M-12 -37l6 6M4 -40l6 6M20 -42l6 6M-34 -22l6 5M-16 -24l6 5M2 -26l6 5M52 -35L70 -36') +
    eye(54, -43),
);

// --- Forest and mountains ---
/** A macaque from the hot springs, with snow on its head. */
export const snowMonkey = toy(
  'boing',
  pen('M-26 -26q-16 -2 -18 -14', 7) +
    paint(SAND, 'M-28 0Q-40 -56 -4 -62Q30 -60 30 -28L44 -24V-14L26 -12L28 0Z') +
    pen('M8 -44Q16 -26 40 -19M-6 0Q-16 -22 2 -26') +
    paint(SAND, 'M-22 -74Q-24 -112 8 -112Q40 -112 38 -74Q34 -52 8 -52Q-18 -52 -22 -74Z') +
    paint(PINK, 'M-8 -78Q-8 -94 8 -88Q26 -94 26 -78Q28 -58 9 -58Q-10 -58 -8 -78Z') +
    eye(3, -79) +
    eye(16, -79) +
    pen('M3 -67q7 5 13 0M7 -73h5') +
    paint(WHITE, 'M-16 -102Q-10 -122 8 -120Q28 -122 32 -102Q20 -106 8 -102Q-6 -106 -16 -102Z'),
);

export const panda = toy(
  'bear',
  legs(BLACK, [-32, -16, 14, 30], 26, 15) +
    paint(WHITE, 'M-46 -30Q-50 -72 -8 -70Q34 -72 38 -34Q20 -14 -8 -16Q-36 -14 -46 -30Z') +
    tint(BLACK, 'M2 -69Q24 -68 32 -56L30 -18Q16 -14 8 -16Q-2 -40 2 -69Z') +
    paint(BLACK, disc(14, -92, 9) + disc(54, -92, 9)) +
    paint(WHITE, 'M6 -68Q8 -94 34 -94Q60 -94 62 -68Q58 -44 34 -44Q10 -44 6 -68Z') +
    tint(BLACK, 'M18 -74Q28 -80 28 -68Q24 -58 16 -62ZM50 -74Q40 -80 40 -68Q44 -58 52 -62Z') +
    tint(WHITE, disc(23, -69, 2.6) + disc(45, -69, 2.6)) +
    tint(BLACK, disc(34, -58, 3.6)) +
    pen('M34 -55q-4 5 -8 1M34 -55q4 5 8 1', 2),
);

export const hedgehog = toy(
  'boing',
  pen('M-22 -8V0h9M20 -8V0h9', 5) +
    paint(
      BROWN,
      'M-46 -10L-60 -18L-48 -26L-58 -40L-42 -42L-46 -58L-30 -54L-28 -70L-14 -60L-6 -74L4 -60L18 -68L20 -52L34 -52L28 -8Z',
    ) +
    pen('M-36 -24l-8 -6M-26 -40l-6 -8M-10 -46l-3 -9M6 -46l3 -9M-18 -24l-7 -7M0 -28l-4 -9') +
    paint(SAND, 'M20 -46Q40 -46 48 -30L66 -18Q62 -6 40 -6H14Q6 -28 20 -46Z') +
    eye(40, -28, 3) +
    tint(BLACK, disc(66, -17, 4.5)) +
    pen('M44 -14q6 2 10 -2', 2),
);

/** The salamander from the lakes of Mexico City. */
export const axolotl = toy(
  'boing',
  paint(PINK, 'M-20 -36Q-54 -56 -92 -34Q-66 -10 -18 -12Z') +
    pen('M14 -52L-6 -66M12 -42L-12 -48M14 -32L-8 -30M62 -52L82 -66M64 -42L88 -48M62 -32L84 -30', 6, RED) +
    paint(PINK, 'M-30 -12L-38 0H-24L-16 -12ZM12 -12L8 0H22L26 -12Z') +
    paint(PINK, 'M-32 -26Q-20 -44 12 -40L26 -12Q-10 -4 -28 -12Z') +
    paint(PINK, 'M8 -42Q10 -66 38 -66Q66 -66 68 -42Q66 -18 38 -18Q10 -18 8 -42Z') +
    eye(22, -44, 3.6) +
    eye(54, -44, 3.6) +
    pen('M28 -34q10 9 20 0') +
    tint(PEACH, disc(18, -33, 4) + disc(58, -33, 4)),
);

// --- Grazing animals ---
export const guanaco = toy(
  'camel',
  legs(SAND, [-32, -20, 12, 24], 42, 8) +
    paint(
      ORANGE,
      'M-38 -40Q-44 -72 -14 -72H8Q18 -84 18 -112L16 -128L26 -120L34 -128L36 -116L56 -108Q58 -98 40 -98Q40 -56 28 -42Q-6 -32 -38 -40Z',
    ) +
    tint(WHITE, 'M38 -96Q38 -58 28 -44Q8 -38 -24 -40Q4 -48 18 -58Q30 -72 30 -94Z') +
    pen('M-38 -62q-10 2 -10 14', 5) +
    eye(37, -109) +
    pen('M46 -102h8', 2),
);

const cattle = ({ color, horns, pattern = '' }) =>
  toy(
    'moose',
    legs(color, [-44, -30, 12, 26], 30, 11) +
      pen('M-52 -56q-12 10 -6 32', 4) +
      paint(color, 'M-54 -28Q-58 -68 -26 -68H22Q40 -66 38 -36Q32 -22 14 -22H-36Z') +
      pattern +
      horns +
      paint(color, 'M24 -66L12 -74L16 -62ZM60 -66L72 -74L68 -62Z') +
      paint(color, 'M24 -72Q42 -82 60 -72L60 -46Q58 -30 42 -30Q26 -30 24 -46Z') +
      paint(PEACH, 'M24 -44Q42 -52 60 -44Q62 -28 42 -28Q22 -28 24 -44Z') +
      eye(33, -58, 3) +
      eye(51, -58, 3) +
      eye(36, -38, 2.4) +
      eye(48, -38, 2.4),
  );

export const cow = cattle({
  color: WHITE,
  horns: paint(SAND, 'M28 -74Q20 -80 22 -90Q32 -86 36 -76ZM56 -74Q64 -80 62 -90Q52 -86 48 -76Z'),
  pattern:
    paint(PINK, 'M-28 -24Q-26 -10 -16 -10Q-6 -10 -4 -24Z') +
    tint(
      BLACK,
      'M-44 -66Q-22 -72 -16 -56Q-22 -40 -38 -44Q-50 -50 -44 -66ZM-4 -67H16Q20 -50 8 -46Q-8 -48 -4 -67ZM-26 -24Q-20 -36 -8 -34L-4 -24Z',
    ),
});

export const bull = cattle({
  color: BROWN,
  horns: paint(WHITE, 'M26 -72Q2 -78 6 -100Q16 -86 36 -80ZM58 -72Q82 -78 78 -100Q68 -86 48 -80Z'),
});

/** The European bison of the Białowieża Forest. */
export const bison = toy(
  'moose',
  legs(BROWN, [-46, -34, 8, 22], 28, 10) +
    pen('M-54 -46q-12 8 -8 26', 4) +
    paint(BROWN, 'M-56 -30Q-60 -58 -34 -62Q-18 -94 10 -94Q40 -92 46 -64L40 -24Q10 -14 -14 -24Q-36 -18 -56 -30Z') +
    tint(DARK_RED, 'M-12 -80Q8 -94 30 -84Q46 -70 42 -48L36 -22Q16 -14 2 -24Q-22 -50 -12 -80Z') +
    pen('M-2 -72q4 8 0 14M10 -56q4 8 0 14M-4 -44q4 8 0 14') +
    paint(WHITE, 'M28 -72Q14 -82 22 -98Q28 -86 40 -80ZM62 -72Q76 -82 68 -98Q62 -86 50 -80Z') +
    paint(BROWN, 'M26 -72Q44 -90 64 -72L62 -40Q56 -22 45 -14Q34 -22 28 -40Z') +
    tint(BLACK, 'M36 -40Q45 -46 55 -40Q54 -30 45 -30Q36 -30 36 -40Z') +
    eye(36, -58, 3) +
    eye(54, -58, 3),
);
