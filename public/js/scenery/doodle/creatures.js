/** Animals, people, plants and food for the foreground. They stand on the origin; animals look to the right. */
import { arch, box, disc, dome, repeat } from '../shapes.js';
import {
  BLACK,
  BLUE,
  BROWN,
  DARK_BLUE,
  DARK_GREY,
  DARK_RED,
  GOLD,
  GREEN,
  GREY,
  LIGHT_GREEN,
  mirror,
  ORANGE,
  PALE_BLUE,
  PEACH,
  PINK,
  PURPLE,
  paint,
  pen,
  place,
  RED,
  SAND,
  TEAL,
  tint,
  toy,
  WHITE,
  YELLOW,
} from './pen.js';

const eye = (x, y, radius = 2.6) => tint(BLACK, disc(x, y, radius));
const eyes = (distance, y, radius) => eye(-distance, y, radius) + eye(distance, y, radius);
const legs = (color, positions, height, width = 9) =>
  paint(
    color,
    repeat(positions, (x) => box(x - width / 2, -height, width, height)),
  );
const bothSides = (drawing) => drawing + mirror(drawing);

// --- Animals ---
export const kiwi = toy(
  'kiwi',
  pen('M-10 -20V0h12M8 -20V0h12', 4) +
    paint(SAND, 'M34 -66Q62 -56 72 -32Q54 -48 32 -52Z') +
    paint(BROWN, 'M-38 -34Q-36 -72 0 -66Q8 -84 26 -80Q44 -76 40 -58Q34 -46 26 -40Q16 -14 -10 -16Q-36 -16 -38 -34Z') +
    pen('M-24 -44q4 6 2 12M-10 -52q4 6 2 12M4 -46q4 6 2 12M-12 -30q4 4 2 8') +
    eye(28, -66),
);

export const sheep = toy(
  'sheep',
  legs(BLACK, [-24, -12, 12, 24], 22, 6) +
    paint(
      WHITE,
      'M-34 -18q-18 -4 -12 -18q-8 -16 10 -20q6 -14 22 -8q12 -10 24 0q16 -4 20 10q14 8 6 20q2 16 -16 16q-10 10 -24 2q-16 8 -30 -2Z',
    ) +
    pen('M-24 -36q4 -8 10 0M-4 -48q4 -8 10 0M-6 -28q4 -8 10 0') +
    paint(BLACK, 'M26 -60Q40 -70 52 -56Q56 -40 46 -34Q32 -32 28 -46Z') +
    tint(WHITE, disc(40, -52, 3.5)),
);

export const kangaroo = toy(
  'boing',
  paint(
    ORANGE,
    'M-66 0Q-46 -8 -36 -20Q-34 -48 -8 -62Q4 -74 6 -90Q2 -106 6 -120Q16 -112 17 -102Q20 -116 28 -120Q30 -108 26 -98Q42 -92 46 -84Q38 -74 22 -76Q24 -60 20 -48L38 -44V-37L16 -36Q14 -18 6 -11L32 -8V0H-12Q-14 -12 -24 -12Q-38 0 -66 0Z',
  ) +
    tint(PEACH, 'M12 -56Q18 -40 8 -24Q2 -36 12 -56Z') +
    pen('M-22 -14Q-28 -34 -8 -36Q6 -34 2 -14') +
    eye(28, -89) +
    eye(44, -85, 3),
);

export const koalaTree =
  paint(
    WHITE,
    'M-14 0Q-4 -90 -12 -190L-50 -226L-44 -232L-6 -204L2 -250H10L8 -196L44 -222L49 -216L10 -176Q4 -90 16 0Z',
  ) +
  repeat([-28, -62, -142, -170], (y) => pen(`M-8 ${y}q6 5 13 1`)) +
  paint(
    GREEN,
    repeat(
      [
        [-52, -228],
        [-30, -250],
        [6, -254],
        [40, -244],
        [56, -212],
      ],
      ([x, y]) => `M${x} ${y + 18}q-30 8 -34 -14q2 -26 32 -24q34 -6 34 18q0 24 -32 20Z`,
    ),
  ) +
  pen('M-62 -226q12 -6 20 2M-6 -260q12 -6 20 2M44 -218q12 -6 18 2') +
  place(
    6,
    -76,
    toy(
      'koala',
      paint(DARK_GREY, 'M-34 0Q-40 -52 0 -56Q40 -52 34 0Q0 18 -34 0Z') +
        tint(WHITE, 'M-14 -4Q-16 -36 0 -38Q16 -36 14 -4Q0 4 -14 -4Z') +
        paint(GREY, disc(-31, -82, 15) + disc(31, -82, 15)) +
        tint(PINK, disc(-31, -82, 7) + disc(31, -82, 7)) +
        paint(GREY, 'M-32 -66Q-32 -94 0 -96Q32 -94 32 -66Q28 -40 0 -40Q-28 -40 -32 -66Z') +
        paint(BLACK, 'M-7 -58Q-8 -76 0 -77Q8 -76 7 -58Q0 -52 -7 -58Z') +
        eyes(17, -70, 3) +
        paint(DARK_GREY, 'M-36 -30q16 -10 30 -2q2 10 -8 11q-14 2 -22 -9ZM36 -24q-16 -10 -30 -2q-2 10 8 11q14 2 22 -9Z'),
    ),
  );

/** Brisbane's "bin chicken". */
export const ibis = toy(
  'ibis',
  pen('M-8 -38L-12 0h12M8 -38L10 0h12', 3.5) +
    paint(BLACK, 'M-30 -52L-56 -38L-40 -60Z') +
    paint(WHITE, 'M-44 -58Q-20 -84 12 -72Q30 -56 14 -42Q-14 -28 -44 -58Z') +
    pen('M-28 -58Q-8 -44 10 -54') +
    paint(BLACK, 'M12 -70Q16 -96 30 -104Q44 -110 48 -98Q76 -90 82 -58Q64 -82 42 -88Q30 -84 24 -60Z') +
    tint(WHITE, disc(40, -98, 2.4)),
);

const camelBody =
  'M-54 -46Q-56 -62 -40 -66Q-28 -102 -14 -68Q-6 -62 4 -68Q16 -102 28 -66Q40 -62 44 -80L48 -102Q50 -114 62 -112L80 -104Q82 -94 64 -94Q62 -62 46 -44Q0 -30 -54 -46Z';
export const camel = toy(
  'camel',
  legs(SAND, [-44, -28, 24, 39], 46) +
    pen('M-54 -58q-12 8 -8 24', 3.5) +
    paint(SAND, camelBody) +
    paint(RED, 'M-20 -68Q-6 -60 10 -69L14 -46H-22Z') +
    pen('M-21 -56L12 -58M-14 -46v7M-4 -46v7M6 -46v7', 2.4, 'currentColor') +
    eye(63, -104) +
    pen('M68 -97h10'),
);

export const elephant = toy(
  'elephant',
  legs(DARK_GREY, [-38, -18, 14, 32], 34, 15) +
    pen('M-54 -60q-12 10 -8 26', 3.5) +
    paint(
      GREY,
      'M-54 -32Q-64 -92 -10 -92Q10 -92 20 -84Q40 -104 60 -84Q72 -66 70 -38Q70 -20 84 -22L86 -12Q62 -6 58 -28Q56 -44 50 -46Q44 -28 36 -28Q-10 -18 -54 -32Z',
    ) +
    paint(PINK, 'M18 -82Q38 -76 34 -50Q28 -34 14 -46Q2 -62 18 -82Z') +
    paint(WHITE, 'M54 -50q4 14 18 12q-8 -4 -8 -14Z') +
    eye(52, -76) +
    paint(RED, 'M-34 -92Q-16 -98 4 -92L6 -58H-36Z') +
    pen('M-35 -68H5M-28 -58v8M-16 -58v8M-4 -58v8', 3, GOLD),
);

export const giraffe = toy(
  'boing',
  legs(YELLOW, [-26, -14, 14, 26], 62, 8) +
    paint(
      YELLOW,
      'M-32 -56Q-34 -86 -8 -88Q10 -90 18 -108L30 -182Q32 -200 46 -198L68 -186Q68 -174 48 -174L34 -92Q34 -62 28 -54Q0 -46 -32 -56Z',
    ) +
    tint(
      BROWN,
      `M-24 -62l2 -14l12 -2l2 12ZM-4 -60l2 -14h12l-2 14ZM14 -76l2 -14l12 -2v14ZM22 -102l3 -14l8 2l-2 12ZM26 -124l3 -14l8 2l-2 12ZM30 -148l2 -14l9 2l-2 12ZM16 -56l4 -10l10 -2l-2 10Z`,
    ) +
    pen('M36 -198l-2 -14M45 -199l2 -14M-32 -74q-10 8 -8 26', 3.5) +
    eye(49, -189),
);

export const acaciaAndGiraffe =
  paint(BROWN, 'M-56 0Q-44 -60 -52 -100L-88 -146L-82 -150L-46 -116L-30 -152L-22 -148L-38 -100Q-32 -50 -42 0Z') +
  paint(GREEN, 'M-106 -140Q-104 -166 -66 -166Q-44 -184 -14 -170Q20 -168 18 -146Q-40 -132 -106 -140Z') +
  paint(LIGHT_GREEN, 'M-74 -172Q-64 -194 -36 -190Q-8 -196 2 -174Q-34 -162 -74 -172Z') +
  pen('M-86 -150q10 -8 20 0M-30 -154q10 -8 20 0M-48 -180q8 -6 16 0') +
  place(38, 0, giraffe, 0.95);

export const zebra = toy(
  'zebra',
  legs(WHITE, [-32, -20, 16, 28], 34, 8) +
    paint(
      WHITE,
      'M-40 -30Q-44 -64 -14 -62Q6 -60 16 -68L30 -92L34 -102L42 -92Q58 -80 64 -66Q58 -58 44 -66Q40 -34 30 -30Q-6 -22 -40 -30Z',
    ) +
    pen('M-30 -60L-34 -30M-18 -61L-20 -28M-6 -60V-27M7 -62L10 -28M18 -68L26 -32M24 -80L40 -62M31 -90L46 -74', 4.5) +
    pen('M-41 -50q-12 8 -10 24', 3.5) +
    eye(45, -80),
);

export const lion = toy(
  'lion',
  legs(YELLOW, [-36, -22, 10, 24], 30, 11) +
    pen('M-42 -46Q-66 -48 -62 -74', 4) +
    paint(BROWN, disc(-62, -76, 6)) +
    paint(YELLOW, 'M-46 -26Q-50 -60 -14 -58H20Q34 -40 28 -26Q-8 -18 -46 -26Z') +
    paint(
      BROWN,
      'M30 -96l12 4l12 -4l6 12l12 4l-2 13l6 12l-11 7l-4 12h-13l-10 7l-10 -8l-13 -1l-2 -13l-9 -9l6 -11l0 -13l12 -3Z',
    ) +
    paint(YELLOW, disc(39, -62, 18)) +
    eye(33, -65) +
    eye(46, -65) +
    paint(BLACK, 'M35 -58h9l-4 6Z') +
    pen('M39 -52q-4 6 -9 2M39 -52q4 6 9 2', 2),
);

export const moose = toy(
  'moose',
  legs(BROWN, [-40, -26, 14, 28], 46, 9) +
    paint(
      BROWN,
      'M-48 -42Q-52 -80 -16 -80Q4 -92 18 -82L34 -98Q46 -108 56 -94L76 -74Q78 -62 62 -66L44 -72Q42 -46 32 -40Q-8 -32 -48 -42Z',
    ) +
    paint(
      SAND,
      'M42 -102Q20 -104 12 -132l10 8l2 -16l9 14l7 -14l3 18ZM48 -102Q66 -104 82 -130l-10 6l-4 -16l-9 14l-8 -12l-2 18Z',
    ) +
    paint(BROWN, 'M44 -70q8 2 6 16q-8 -2 -6 -16Z') +
    eye(49, -89) +
    eye(72, -70, 2.2),
);

/** A husky in its harness, for the sled dog race that starts in Anchorage. */
export const husky = toy(
  'husky',
  pen('M-34 -42Q-60 -48 -50 -72Q-40 -76 -40 -66', 9) +
    pen('M-34 -42Q-60 -48 -50 -72Q-40 -76 -40 -66', 5, GREY) +
    legs(WHITE, [-28, -16, 14, 26], 30, 9) +
    paint(
      GREY,
      'M-38 -28Q-42 -54 -16 -54H14L26 -70L28 -88L38 -76L48 -86L50 -70L68 -60Q68 -50 52 -50L40 -46Q38 -28 28 -24Q-8 -20 -38 -28Z',
    ) +
    tint(WHITE, 'M36 -62L50 -62L66 -57Q62 -52 50 -52L38 -48Q34 -32 26 -27Q24 -46 36 -62Z') +
    pen('M-14 -53L-10 -25M-12 -40L30 -44M16 -54L30 -42', 4, RED) +
    eye(47, -67) +
    tint(BLACK, disc(67, -58, 3.2)),
);

const bearBody = (color, arms) =>
  arms +
  paint(color, 'M-27 -72Q-40 -20 -30 0H-5L0 -14L5 0H30Q40 -20 27 -72Z') +
  tint(PEACH, 'M-14 -20Q-18 -56 0 -58Q18 -56 14 -20Q0 -12 -14 -20Z') +
  paint(color, disc(-18, -112, 9) + disc(18, -112, 9)) +
  paint(color, 'M-27 -90Q-26 -116 0 -116Q26 -116 27 -90Q24 -68 0 -68Q-24 -68 -27 -90Z') +
  paint(PEACH, 'M-12 -81Q-10 -92 0 -92Q10 -92 12 -81Q8 -72 0 -72Q-8 -72 -12 -81Z') +
  tint(BLACK, disc(0, -87, 4)) +
  eyes(12, -98, 3);
const raisedArm = (color) => paint(color, 'M20 -50Q46 -66 52 -96Q44 -108 36 -98Q32 -82 14 -72Z');
/** Stands upright with raised paws, like the bear of Berlin. */
export const bear = (color) => toy('bear', bearBody(color, bothSides(raisedArm(color))));

/** The bear and the strawberry tree, Madrid's coat of arms. */
export const bearAndStrawberryTree =
  paint(BROWN, 'M36 0Q44 -40 38 -76H48Q52 -40 52 0Z') +
  paint(GREEN, 'M12 -74Q-4 -98 18 -110Q20 -136 46 -130Q74 -136 76 -108Q94 -92 74 -76Q42 -62 12 -74Z') +
  tint(
    RED,
    repeat(
      [disc(22, -92, 4.5), disc(40, -112, 4.5), disc(62, -106, 4.5), disc(46, -86, 4.5), disc(68, -86, 4.5)],
      (d) => d,
    ),
  ) +
  toy(
    'bear',
    paint(
      BROWN,
      'M-36 0Q-44 -44 -20 -66Q-18 -92 2 -98L4 -108L12 -100Q24 -100 30 -88Q26 -78 12 -78Q10 -70 8 -64L34 -70L36 -60L8 -48Q8 -26 4 -10L14 -6V0Z',
    ) +
      eye(13, -91) +
      tint(BLACK, disc(28, -88, 3)),
  );

export const cat = (color) =>
  toy(
    'cat',
    pen('M-26 -8Q-52 -12 -44 -40Q-38 -50 -34 -42', 7) +
      pen('M-26 -8Q-52 -12 -44 -40Q-38 -50 -34 -42', 3, color) +
      paint(color, 'M-24 0Q-30 -44 -2 -48Q24 -44 22 0Z') +
      paint(color, 'M-22 -58L-20 -84L-8 -74H6L18 -84L20 -58Q16 -40 -1 -40Q-18 -40 -22 -58Z') +
      tint(WHITE, 'M-10 -4Q-10 -30 -1 -32Q8 -30 8 -4Z') +
      eye(-9, -60) +
      eye(7, -60) +
      tint(PINK, 'M-4 -54h6l-3 4Z') +
      pen('M-16 -52l-14 -2M-16 -49l-13 4M14 -52l14 -2M14 -49l13 4', 1.6),
  );

/** The waving cat of Japanese shops. */
export const luckyCat = toy(
  'cat',
  paint(WHITE, 'M-26 0Q-34 -44 0 -48Q34 -44 26 0Z') +
    paint(WHITE, 'M18 -40Q36 -56 32 -92Q24 -100 18 -90Q18 -66 8 -56Z') +
    paint(WHITE, 'M-28 -62L-26 -92L-12 -80H10L22 -92L24 -62Q20 -42 -2 -42Q-24 -42 -28 -62Z') +
    tint(RED, 'M-23 -86l8 8l-8 6ZM19 -86l-8 8l8 6Z') +
    tint(RED, box(-20, -45, 38, 6)) +
    paint(GOLD, 'M-10 -12Q-10 -34 1 -35Q12 -34 12 -12Q1 -4 -10 -12Z') +
    pen('M1 -29V-12M-4 -24H6') +
    pen('M-16 -62q5 -6 9 0M5 -62q5 -6 9 0') +
    pen('M-2 -55q-5 7 -9 1M-2 -55q5 7 9 1', 2),
);

export const owl = toy(
  'owl',
  paint(BROWN, 'M-28 -40Q-34 -90 -22 -96L-10 -86H10L22 -96Q34 -90 28 -40Q20 -6 0 -6Q-20 -6 -28 -40Z') +
    paint(SAND, 'M-15 -28Q-17 -56 0 -58Q17 -56 15 -28Q8 -14 0 -14Q-8 -14 -15 -28Z') +
    pen('M-8 -46q4 5 8 0q4 5 8 0M-9 -34q4 5 9 0q4 5 9 0') +
    paint(WHITE, disc(-12, -72, 12) + disc(12, -72, 12)) +
    eyes(11, -72, 5) +
    paint(GOLD, 'M-5 -66H5L0 -55Z') +
    pen('M-10 -7v7M-5 -7v7M5 -7v7M10 -7v7', 3, GOLD),
);

export const dolphin =
  toy(
    'dolphin',
    paint(
      BLUE,
      'M-66 -34Q-80 -38 -84 -54Q-70 -54 -60 -46Q-54 -60 -42 -64Q-44 -52 -48 -42Q-30 -70 4 -74Q2 -92 -10 -98Q16 -98 24 -72Q48 -64 56 -48L76 -42Q72 -32 52 -34Q30 -32 10 -40L2 -18Q-10 -26 -8 -42Q-34 -40 -48 -26Q-58 -28 -66 -34Z',
    ) +
      tint(WHITE, 'M62 -38Q30 -52 2 -44Q28 -32 62 -38Z') +
      eye(44, -50),
  ) + pen('M-60 0q8 -12 16 0t16 0t16 0t16 0t16 0t16 0t16 0', 3, DARK_BLUE);

export const whale = toy(
  'whale',
  pen('M6 -66V-84M6 -84q-12 -14 -18 0M6 -84q12 -14 18 0', 3.5, DARK_BLUE) +
    paint(
      DARK_BLUE,
      'M-58 -46Q-72 -62 -84 -58Q-80 -74 -66 -74Q-56 -84 -46 -80Q-46 -68 -52 -60Q-46 -40 -28 -46Q-10 -68 22 -66Q66 -62 66 -24Q60 0 20 0H-10Q-52 -4 -58 -46Z',
    ) +
    paint(WHITE, 'M64 -22Q40 -14 22 -20Q0 -28 -18 -4Q-8 0 20 0Q56 0 64 -22Z') +
    pen('M34 -14L30 -1M20 -16L14 -1M6 -14L-2 -2') +
    eye(40, -34, 3.2),
);

export const turtle = toy(
  'boing',
  paint(LIGHT_GREEN, 'M28 -22Q60 -14 58 4Q36 4 18 -12ZM-34 -20Q-58 -14 -58 0Q-38 2 -24 -12Z') +
    paint(LIGHT_GREEN, 'M38 -34Q46 -52 64 -46Q76 -38 66 -28Q52 -20 38 -22Z') +
    paint(GREEN, 'M-46 -18Q-38 -60 2 -60Q40 -58 46 -18Q0 -6 -46 -18Z') +
    pen('M-16 -54L-24 -14M18 -56L24 -14M-34 -38L34 -40') +
    eye(61, -38),
);

/** The coquí, the singing frog of Puerto Rico. */
export const frog = toy(
  'frog',
  paint(LIGHT_GREEN, 'M-46 0Q-52 -28 -26 -34Q-10 -58 20 -52Q46 -52 50 -32Q44 -18 26 -16L34 0H16L10 -12L-10 -10L-4 0Z') +
    paint(LIGHT_GREEN, disc(24, -52, 9)) +
    eye(26, -53, 4) +
    pen('M48 -32Q36 -26 24 -32M-28 -8Q-38 -26 -16 -26') +
    tint(GREEN, disc(-12, -38, 4) + disc(0, -32, 3) + disc(2, -44, 3)) +
    pen('M60 -52q8 8 2 18M70 -60q14 14 4 32', 3),
);

export const crab = toy(
  'boing',
  pen('M-26 -14L-44 -2M-22 -10L-34 2M26 -14L44 -2M22 -10L34 2M-28 -26L-44 -38M28 -26L44 -38', 4) +
    paint(RED, 'M-34 -22Q-28 -44 0 -44Q28 -44 34 -22Q20 -6 0 -6Q-20 -6 -34 -22Z') +
    paint(
      RED,
      'M-48 -36Q-62 -48 -50 -62L-46 -50L-36 -58Q-32 -42 -48 -36ZM48 -36Q62 -48 50 -62L46 -50L36 -58Q32 -42 48 -36Z',
    ) +
    pen('M-10 -42V-54M10 -42V-54', 3) +
    eyes(10, -56, 4) +
    pen('M-9 -20q9 7 18 0'),
);

/** A frigate bird, or from further away any bird. */
export const birdInFlight =
  paint(
    BLACK,
    'M-58 -14Q-36 -40 -10 -16L0 -20L10 -16Q36 -40 58 -14Q32 -22 12 -2L22 20L4 8L-10 22L-10 -2Q-32 -22 -58 -14Z',
  ) + tint(RED, disc(6, -11, 5));

/** A flying fox. */
export const fruitBat = toy(
  'bat',
  paint(
    DARK_GREY,
    'M0 -14Q-26 -44 -64 -30Q-52 -18 -54 -2Q-40 -10 -32 4Q-20 -6 -8 10L0 18L8 10Q20 -6 32 4Q40 -10 54 -2Q52 -18 64 -30Q26 -44 0 -14Z',
  ) +
    paint(BROWN, 'M-10 -18L-9 -34L-2 -26H3L10 -34L11 -18Q14 4 0 12Q-13 4 -10 -18Z') +
    eyes(4, -17, 2),
);

// --- People and figures ---
export const queensGuard =
  paint(BLACK, 'M-18 0V-34H18V0H3V-28H-3V0Z') +
  paint(RED, 'M-20 -30L-18 -66Q0 -74 18 -66L20 -30Z') +
  tint(WHITE, box(-18, -42, 36, 5)) +
  paint(PEACH, disc(0, -74, 12)) +
  paint(BLACK, 'M-16 -76Q-20 -114 0 -116Q20 -114 16 -76Z') +
  eyes(5, -71, 2) +
  tint(GOLD, disc(0, -60, 2.5) + disc(0, -51, 2.5));

/** A woman in a hanbok. */
export const hanbok =
  paint(RED, 'M-12 -56Q-42 -24 -40 0Q0 8 40 0Q42 -24 12 -56Z') +
  pen('M-14 -44Q-26 -20 -24 0M0 -48V2M14 -44Q26 -20 24 0', 1.8) +
  paint(YELLOW, 'M-14 -50L-34 -42L-32 -56L-14 -74H14L32 -56L34 -42L14 -50Z') +
  paint(DARK_BLUE, 'M-2 -70L2 -60L12 -30L5 -28L-2 -58L-10 -36L-15 -40L-6 -62Z') +
  paint(BLACK, disc(0, -106, 8)) +
  paint(BLACK, disc(0, -90, 16)) +
  paint(PEACH, 'M-12 -90Q-4 -98 0 -100Q4 -98 12 -90Q12 -76 0 -75Q-12 -76 -12 -90Z') +
  eyes(5, -87, 2) +
  pen('M-3 -81q3 3 6 0', 1.8);

/** Ondel-ondel, the giant puppets of Jakarta. */
const ondelOndel = (face, dress, sash) =>
  paint(dress, 'M-22 0L-20 -58Q0 -68 20 -58L22 0Z') +
  tint(sash, 'M-18 -58L-8 -62L18 -14L16 -2Z') +
  pen(
    repeat([-60, -40, -20, 0, 20, 40, 60], (degrees) => {
      const angle = ((degrees - 90) * Math.PI) / 180;
      return `M0 -86L${(Math.cos(angle) * 40).toFixed(1)} ${(-86 + Math.sin(angle) * 40).toFixed(1)}`;
    }),
    4,
    GOLD,
  ) +
  tint(
    RED,
    repeat([-60, -40, -20, 0, 20, 40, 60], (degrees) => {
      const angle = ((degrees - 90) * Math.PI) / 180;
      return disc(Math.cos(angle) * 41, -86 + Math.sin(angle) * 41, 5);
    }),
  ) +
  paint(face, 'M-18 -84Q-18 -104 0 -104Q18 -104 18 -84Q16 -60 0 -60Q-16 -60 -18 -84Z') +
  paint(GOLD, 'M-20 -92Q0 -116 20 -92Q0 -100 -20 -92Z') +
  eyes(7, -84, 3) +
  paint(WHITE, 'M-7 -72Q0 -68 7 -72Q4 -64 0 -64Q-4 -64 -7 -72Z');
export const ondelOndelPair =
  place(-30, 0, ondelOndel(RED, TEAL, YELLOW)) + place(32, 0, ondelOndel(WHITE, PINK, GREEN));

/** Syrenka, the mermaid of Warsaw, with sword and shield. */
export const mermaid =
  pen('M30 -66L44 -116', 8) +
  pen('M30 -66L44 -116', 4, GREY) +
  pen('M22 -74L38 -64', 4, GOLD) +
  paint(TEAL, 'M-16 -50Q-28 -14 0 -8Q26 -2 40 -18L36 -36L54 -24L70 -32Q66 -12 46 -8Q18 12 -18 2Q-46 -14 14 -50Z') +
  pen('M-16 -36q7 6 13 0q7 6 13 0M-20 -22q7 6 13 0q7 6 13 0') +
  paint(PEACH, 'M-14 -46Q-14 -76 0 -78L26 -76L30 -66L14 -64L12 -46Z') +
  paint(ORANGE, 'M-18 -58Q-26 -106 0 -108Q20 -106 14 -80Q-2 -76 -18 -58Z') +
  paint(PEACH, 'M-8 -88Q0 -102 12 -92Q16 -76 4 -74Q-8 -76 -8 -88Z') +
  eye(0, -87, 1.8) +
  eye(8, -87, 1.8) +
  paint(RED, disc(-20, -54, 17)) +
  paint(GOLD, disc(-20, -54, 7));

export const tangoCouple =
  paint(BLACK, 'M-26 0L-20 -42L-22 -70L0 -76L4 -44L-8 -40L-10 0ZM-8 -40L10 -4L2 0L-16 -36Z') +
  paint(PEACH, disc(-10, -86, 9)) +
  paint(BLACK, 'M-26 -92Q-10 -86 6 -92L0 -96L-3 -105H-17L-19 -96Z') +
  paint(RED, 'M6 -70L20 -72L22 -46Q36 -24 46 -18Q30 -4 12 -12L8 0L2 -2L6 -42Z') +
  paint(PEACH, disc(12, -81, 9)) +
  paint(BLACK, 'M4 -84Q8 -96 20 -90Q28 -82 20 -76Q16 -86 4 -84Z') +
  pen('M-20 -66L-34 -58L24 -62M20 -66L40 -76', 4);

export const snowman = toy(
  'boing',
  paint(WHITE, disc(0, -24, 25)) +
    paint(WHITE, disc(0, -62, 18)) +
    pen('M-22 -34L-42 -52M22 -34L42 -52', 3.5) +
    paint(BLACK, `${box(-18, -82, 36, 5)}${box(-12, -102, 24, 20)}`) +
    tint(RED, box(-11, -88, 22, 5)) +
    paint(ORANGE, 'M0 -64L18 -59L0 -56Z') +
    eyes(6, -67, 2.4) +
    paint(RED, 'M-16 -50Q0 -40 16 -50L16 -43Q0 -33 -16 -43ZM8 -42l8 18l-9 2l-5 -18Z') +
    eye(0, -28) +
    eye(0, -16),
);

// --- Plants ---
const tulip = (color, height) =>
  pen(`M0 0V${-height}`, 3.5, GREEN) +
  paint(GREEN, 'M0 0Q-18 -12 -16 -30Q-4 -20 0 0Q4 -16 16 -24Q16 -8 0 0Z') +
  paint(color, `M-11 ${-height - 20}l7 7l4 -10l5 10l7 -7q5 24 -12 26q-16 -2 -11 -26Z`);
export const tulips = repeat(
  [
    [-56, RED, 34],
    [-34, YELLOW, 46],
    [-12, PINK, 36],
    [10, RED, 48],
    [32, PURPLE, 36],
    [54, ORANGE, 46],
  ],
  ([x, color, height]) => place(x, 0, tulip(color, height)),
);

const sunflower = (height) => {
  const petals = Array.from({ length: 8 }, (_, index) => {
    const angle = (index * Math.PI) / 4;
    return disc(Math.cos(angle) * 15, -height + Math.sin(angle) * 15, 9);
  });
  return (
    pen(`M0 0V${-height}`, 4.5, GREEN) +
    paint(GREEN, 'M0 -10Q-22 -18 -24 -34Q-4 -30 0 -10Q8 -28 24 -28Q20 -12 0 -10Z') +
    paint(GOLD, petals.join('')) +
    paint(BROWN, disc(0, -height, 11)) +
    pen(`M-6 ${-height - 6}l12 12M6 ${-height - 6}l-12 12`, 1.5)
  );
};
export const sunflowers = place(-40, 0, sunflower(62)) + place(0, 0, sunflower(82)) + place(40, 0, sunflower(58));

/** Hydrangeas line the roads of the Azores. */
export const hydrangeas = repeat(
  [
    [-44, BLUE],
    [2, PURPLE],
    [46, BLUE],
  ],
  ([x, color]) =>
    place(
      x,
      0,
      paint(GREEN, 'M0 0Q-34 -6 -32 -30Q-12 -28 0 0Q12 -28 32 -30Q34 -6 0 0Z') +
        paint(color, 'M-22 -34q-10 -14 6 -20q4 -16 18 -10q18 -4 18 12q14 10 0 20q-6 12 -20 8q-16 4 -22 -10Z') +
        pen('M-10 -42q4 -6 8 0q-4 6 -8 0M2 -52q4 -6 8 0q-4 6 -8 0M4 -34q4 -6 8 0q-4 6 -8 0', 1.8),
    ),
);

export const hibiscus = (color = RED) =>
  paint(GREEN, 'M-8 -10Q-44 -4 -50 -28Q-24 -38 -8 -10ZM10 -10Q42 0 52 -22Q28 -36 10 -10Z') +
  place(
    0,
    -34,
    repeat(
      [0, 72, 144, 216, 288],
      (angle) => `<g transform="rotate(${angle})">${paint(color, 'M0 0Q-26 -18 -14 -36Q0 -44 14 -36Q26 -18 0 0Z')}</g>`,
    ) +
      pen('M0 0L20 -20', 5, GOLD) +
      tint(GOLD, disc(20, -20, 5) + disc(13, -22, 3) + disc(22, -12, 3)),
  );

export const cherryTree =
  paint(BROWN, 'M-10 0Q-2 -40 -8 -72L-36 -104L-30 -109L-4 -88L6 -122L13 -120L8 -84L32 -106L37 -100L8 -66Q4 -36 14 0Z') +
  paint(
    PINK,
    'M-52 -92Q-72 -116 -46 -130Q-42 -158 -12 -150Q12 -166 30 -146Q60 -144 54 -116Q66 -94 42 -88Q26 -74 8 -88Q-10 -74 -26 -86Q-40 -80 -52 -92Z',
  ) +
  tint(
    WHITE,
    repeat([disc(-36, -112, 4), disc(-10, -130, 4), disc(20, -128, 4), disc(36, -106, 4), disc(0, -102, 4)], (d) => d),
  ) +
  pen('M-50 -62l6 4M-34 -40l6 -3M40 -60l6 4M48 -34l6 -4', 4, PINK);

export const cypress = (height) =>
  paint(BROWN, box(-4, -16, 8, 16)) +
  paint(GREEN, `M0 ${-height}Q24 ${-height * 0.4} 14 -12Q0 -4 -14 -12Q-24 ${-height * 0.4} 0 ${-height}Z`) +
  pen(`M-4 ${-height * 0.7}Q-10 ${-height * 0.4} -5 -24M5 ${-height * 0.55}Q9 ${-height * 0.3} 5 -20`);

/** The umbrella pine of Rome. */
export const umbrellaPine = (height) =>
  paint(
    BROWN,
    `M-6 0L-4 ${-height * 0.6}L-24 ${-height * 0.75}H-16L0 ${-height * 0.66}L16 ${-height * 0.75}H24L4 ${-height * 0.58}L7 0Z`,
  ) +
  paint(
    GREEN,
    `M-50 ${-height * 0.72}Q-52 ${-height * 0.94} -18 ${-height * 0.94}Q0 ${-height * 1.06} 20 ${-height * 0.94}Q52 ${-height * 0.94} 50 ${-height * 0.72}Q0 ${-height * 0.64} -50 ${-height * 0.72}Z`,
  ) +
  pen(`M-32 ${-height * 0.78}q8 -8 16 0M4 ${-height * 0.82}q8 -8 16 0`);

/** A saguaro that wears a sombrero. */
export const cactusWithSombrero =
  paint(
    GREEN,
    'M-13 0V-26H-22Q-36 -28 -34 -58Q-28 -64 -22 -58V-42H-13V-76Q0 -90 13 -76V-34H22V-52Q28 -58 34 -52Q36 -20 22 -20H13V0Z',
  ) +
  pen('M-5 -12V-22M5 -30V-40M-5 -48V-58M5 -62V-70M-28 -46V-54M28 -34V-44') +
  eyes(5, -66, 2) +
  paint(
    YELLOW,
    'M-44 -84Q-46 -94 -36 -92Q-18 -84 -15 -88Q-12 -116 0 -116Q12 -116 15 -88Q18 -84 36 -92Q46 -94 44 -84Q24 -68 0 -70Q-24 -68 -44 -84Z',
  ) +
  pen('M-15 -92Q0 -84 15 -92', 5, RED);

/** Almaty is named after its apples. */
export const apple =
  paint(RED, 'M0 -58Q-44 -72 -42 -30Q-34 4 -12 0Q0 -6 12 0Q34 4 42 -30Q44 -72 0 -58Z') +
  pen('M0 -56Q0 -72 8 -80', 5) +
  paint(GREEN, 'M6 -70Q20 -90 42 -80Q32 -62 6 -70Z') +
  pen('M-28 -42Q-28 -52 -18 -54', 4, WHITE);

// --- Food and things ---
export const pizza =
  paint(ORANGE, 'M-40 -70Q0 -90 40 -70L36 -58Q0 -76 -36 -58Z') +
  paint(YELLOW, 'M-36 -60Q0 -76 36 -60L0 0Z') +
  paint(RED, disc(-12, -50, 7) + disc(13, -48, 7) + disc(0, -26, 6)) +
  tint(GREEN, 'M-2 -58q6 -4 10 2q-6 4 -10 -2ZM-14 -36q6 -2 8 4q-6 2 -8 -4Z');

/** The gourd with a metal straw from which Argentina drinks. */
export const mate =
  pen('M10 -52L26 -92', 7) +
  pen('M10 -52L26 -92', 3, GREY) +
  paint(BROWN, 'M-22 -58Q-38 -24 -18 -4H18Q38 -24 22 -58Z') +
  paint(GREY, box(-24, -64, 48, 9)) +
  tint(GREEN, 'M-18 -65Q0 -76 18 -65Z') +
  pen('M-22 -36q7 -6 11 0t11 0t11 0t11 0', 2.4, SAND);

export const football =
  paint(WHITE, disc(0, -24, 24)) +
  tint(
    BLACK,
    'M0 -34L10 -27L6 -15H-6L-10 -27ZM-7 -47L0 -42L7 -47ZM-22 -32L-15 -28L-19 -18ZM22 -32L15 -28L19 -18ZM-13 -4L-7 -9L-3 -1ZM13 -4L7 -9L3 -1Z',
  ) +
  pen('M0 -34V-42M10 -27L15 -28M6 -15L8 -9M-6 -15L-8 -9M-10 -27L-15 -28', 2);

export const flamencoFan =
  paint(RED, 'M0 0L-48 -40Q-44 -84 0 -88Q44 -84 48 -40Z') +
  paint(BLACK, 'M-48 -40Q-44 -84 0 -88Q44 -84 48 -40L40 -34Q36 -72 0 -76Q-36 -72 -40 -34Z') +
  pen('M0 0L-36 -56M0 0L-20 -72M0 0V-76M0 0L20 -72M0 0L36 -56');

export const coffeeCup =
  pen('M-10 -56q-8 -10 0 -18t0 -18M10 -56q-8 -10 0 -18t0 -18', 3) +
  pen('M28 -38q20 -4 16 12q-6 12 -20 8', 5) +
  paint(WHITE, 'M-32 -46H32Q32 -8 14 -6H-14Q-32 -8 -32 -46Z') +
  tint(BROWN, box(-28, -46, 56, 7)) +
  paint(GREY, 'M-46 -6H46L36 2H-36Z');

/** A decorated skull for the Day of the Dead. */
export const sugarSkull =
  paint(WHITE, 'M-34 -50Q-34 -88 0 -88Q34 -88 34 -50Q34 -34 22 -28V-6Q0 2 -22 -6V-28Q-34 -34 -34 -50Z') +
  paint(PINK, disc(-14, -46, 11)) +
  paint(TEAL, disc(14, -46, 11)) +
  tint(BLACK, disc(-14, -46, 6) + disc(14, -46, 6)) +
  tint(BLACK, 'M0 -38L5 -28H-5Z') +
  pen('M-16 -16H16M-9 -21v10M0 -21v10M9 -21v10') +
  tint(RED, 'M0 -62q-12 -6 -6 -14q6 -2 6 4q0 -6 6 -4q6 8 -6 14Z') +
  tint(GOLD, disc(-20, -68, 3) + disc(20, -68, 3));

/** A painted Easter egg, as Ukraine makes them. */
export const paintedEgg =
  paint(RED, 'M0 -76Q32 -60 30 -26Q24 0 0 0Q-24 0 -30 -26Q-32 -60 0 -76Z') +
  tint(YELLOW, 'M-29 -40H29L30 -24H-30Z') +
  pen('M-29 -24L-20 -40L-10 -24L0 -40L10 -24L20 -40L29 -24') +
  pen('M0 -68V-46M-9 -60L9 -52M9 -60L-9 -52M-14 -12h28', 3, WHITE);

export const amphora =
  pen('M-10 -84Q-40 -84 -24 -56M10 -84Q40 -84 24 -56', 5) +
  paint(ORANGE, 'M-12 -94H12L9 -74Q34 -62 28 -34Q20 -10 10 -6L14 0H-14L-10 -6Q-20 -10 -28 -34Q-34 -62 -9 -74Z') +
  tint(BLACK, 'M-29 -48H29L28 -34H-28Z') +
  pen('M-24 -38v-6h8v4h-4M-10 -38v-6h8v4h-4M4 -38v-6h8v4h-4M18 -38v-6h6', 1.8, ORANGE) +
  pen('M-18 -18H18M-10 -76H10');

export const hotDog =
  paint(ORANGE, 'M-46 -18Q-46 -40 -30 -40H30Q46 -40 46 -18Q40 0 0 0Q-40 0 -46 -18Z') +
  paint(DARK_RED, 'M-56 -34Q-56 -46 -44 -46H44Q56 -46 56 -34Q56 -24 44 -24H-44Q-56 -24 -56 -34Z') +
  pen('M-44 -34q6 -10 12 0t12 0t12 0t12 0t12 0t12 0t12 0', 4, GOLD);

export const surfboards = repeat(
  [
    [-26, RED, YELLOW, -6],
    [2, YELLOW, TEAL, 0],
    [30, BLUE, WHITE, 6],
  ],
  ([x, color, stripe, angle]) =>
    `<g transform="translate(${x} 0) rotate(${angle})">${paint(color, 'M0 -112Q20 -70 12 0H-12Q-20 -70 0 -112Z')}${tint(stripe, box(-13, -50, 26, 12))}${pen('M0 -104V0', 1.8)}</g>`,
);

export const ukulele = `<g transform="rotate(18)">${
  paint(BROWN, `${box(-5, -104, 10, 54)}${box(-9, -120, 18, 18)}`) +
  paint(ORANGE, 'M0 -56Q22 -56 18 -38Q16 -32 24 -22Q28 2 0 2Q-28 2 -24 -22Q-16 -32 -18 -38Q-22 -56 0 -56Z') +
  paint(BLACK, disc(0, -32, 7)) +
  pen('M-2 -102V-12M2 -102V-12M-8 -11H8', 1.6)
}</g>`;

export const clapperboard =
  paint(BLACK, box(-36, -48, 72, 48)) +
  `<g transform="rotate(-14 -36 -50)">${paint(WHITE, box(-36, -64, 72, 14))}${tint(BLACK, 'M-24 -64h12l-8 14h-12ZM0 -64h12l-8 14h-12ZM24 -64h12v4l-6 10h-14Z')}</g>` +
  paint(WHITE, box(-36, -50, 72, 10)) +
  tint(BLACK, 'M-22 -50h12l6 10h-12ZM4 -50h12l6 10h-12Z') +
  pen('M-28 -28H28M-28 -14H28M0 -28V-4', 2, WHITE);

export const skis =
  pen('M-34 0L-18 -104M34 0L18 -104', 3.5) +
  paint(RED, 'M-16 0V-112Q-12 -124 -4 -116V0Z') +
  paint(RED, 'M4 0V-116Q12 -124 16 -112V0Z') +
  tint(YELLOW, box(-15, -74, 10, 20) + box(5, -74, 10, 20));

export const lantern = (color = RED) =>
  pen('M0 -74V-64M0 -18V-2M-4 -18V-4M4 -18V-4', 2.4) +
  paint(color, 'M-12 -60H12Q34 -42 12 -22H-12Q-34 -42 12 -60Z') +
  paint(GOLD, box(-12, -65, 24, 6) + box(-12, -23, 24, 6)) +
  pen('M0 -59V-23M-8 -59Q-20 -42 -8 -23M8 -59Q20 -42 8 -23', 1.8);

export const telephoneBox =
  paint(RED, `${box(-24, -104, 48, 104)}${box(-28, -112, 56, 10)}`) +
  paint(RED, 'M-24 -112Q0 -126 24 -112Z') +
  paint(WHITE, box(-18, -100, 36, 9)) +
  paint(
    PALE_BLUE,
    repeat([-85, -68, -51, -34], (y) => box(-17, y, 15, 14) + box(2, y, 15, 14)),
  ) +
  tint(GOLD, disc(0, -107, 2.5));

/** A small café with a striped awning. */
export const cafe =
  paint(PEACH, box(-44, -80, 88, 80)) +
  paint(PALE_BLUE, box(-36, -46, 40, 30)) +
  paint(DARK_RED, arch(24, 0, 22, 48)) +
  paint(RED, 'M-52 -52L-42 -74H42L52 -52Z') +
  tint(WHITE, 'M-32 -53L-27 -73H-14L-15 -53ZM2 -53L0 -73H14L19 -53ZM36 -53L28 -73H40L49 -54Z') +
  pen('M-52 -52q5 8 10 0t10 0t10 0t10 0t10 0t10 0t10 0t10 0t10 0t10 0') +
  pen('M-76 -24H-50M-63 -24V0M-72 0H-54', 4) +
  paint(WHITE, 'M-69 -34h12q0 9 -6 9q-6 0 -6 -9Z');

export const yurt =
  paint(WHITE, 'M-52 0V-34H52V0Z') +
  paint(WHITE, 'M-58 -32Q-38 -62 -12 -70H12Q38 -62 58 -32Z') +
  paint(RED, box(-54, -40, 108, 8)) +
  pen('M-50 -36l6 -4l6 4l6 -4l6 4l6 -4l6 4l6 -4l6 4l6 -4l6 4l6 -4l6 4l6 -4l6 4l6 -4l6 4', 2, GOLD) +
  paint(GOLD, dome(0, -69, 11)) +
  paint(BROWN, box(-12, -30, 24, 30)) +
  pen('M0 -30V0');
