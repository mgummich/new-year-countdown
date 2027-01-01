/** Cars, trains and boats for the foreground. They stand on the origin and are about 120 units wide. */
import { box, disc, repeat } from '../shapes.js';
import {
  BLACK,
  BLUE,
  BROWN,
  DARK_BLUE,
  DARK_GREY,
  GOLD,
  GREEN,
  GREY,
  ORANGE,
  PALE_BLUE,
  PINK,
  paint,
  pen,
  RED,
  SAND,
  TEAL,
  tint,
  WHITE,
  YELLOW,
} from './pen.js';
import { windows } from './props.js';

const WATERLINE = pen('M-72 2q9 -8 18 0t18 0t18 0t18 0t18 0t18 0t18 0t18 0', 3, DARK_BLUE);

const wheel = (x, radius = 9) => paint(BLACK, disc(x, -radius, radius)) + tint(GREY, disc(x, -radius, radius * 0.42));
/** A wheel one can look through. */
const spokedWheel = (x, radius) =>
  pen(disc(x, -radius, radius), 4) +
  pen(
    `M${x - radius} ${-radius}h${radius * 2}M${x} ${-radius * 2}v${radius * 2}M${x - radius * 0.7} ${-radius * 1.7}l${radius * 1.4} ${radius * 1.4}M${x + radius * 0.7} ${-radius * 1.7}l${-radius * 1.4} ${radius * 1.4}`,
    1.2,
  );

/** `details` are drawn on the doors. */
export const taxi = (color, details = '') =>
  paint(color, 'M-58 -11V-30Q-56 -40 -38 -42L-23 -65H23L40 -42Q58 -40 59 -27V-11Z') +
  paint(PALE_BLUE, 'M-28 -44L-17 -59H-3V-44ZM4 -44V-59H19L30 -44Z') +
  pen('M0 -44V-12M8 -34h7') +
  details +
  paint(YELLOW, disc(54, -29, 4.5)) +
  paint(WHITE, box(-15, -76, 30, 11)) +
  wheel(-33, 11) +
  wheel(34, 11);
/** The chequered band of New York's cabs. */
export const chequers = tint(
  BLACK,
  repeat([-54, -42, -30, -18, -6, 6, 18, 30, 42], (x) => box(x, -28, 6, 5) + box(x + 6, -23, 6, 5)),
);

/** A pink car without a roof, for Los Angeles. */
export const convertible =
  paint(PALE_BLUE, 'M8 -40L18 -62H24L22 -40Z') +
  paint(BROWN, 'M-34 -40V-52Q-26 -58 -18 -52V-40Z') +
  paint(PINK, 'M-72 -12L-76 -48L-50 -40H24Q64 -40 72 -26V-12Z') +
  tint(WHITE, box(-66, -28, 130, 5)) +
  pen('M-30 -38V-14M14 -38V-14M4 -40L-4 -50') +
  paint(YELLOW, disc(65, -26, 4.5)) +
  wheel(-42, 12) +
  wheel(42, 12);

export const bus = (color, trim = WHITE) =>
  paint(color, 'M-60 -9V-80Q-60 -87 -52 -87H53Q61 -87 61 -79V-9Z') +
  windows([-52, -31, -10, 11, 34], [-79], 17, 18, PALE_BLUE) +
  windows([-52, -31, -10, 11], [-45], 17, 18, PALE_BLUE) +
  tint(trim, box(-58, -56, 117, 6)) +
  paint(BLACK, box(36, -47, 16, 36)) +
  wheel(-34, 11) +
  wheel(18, 11);

/** A tram car on its rails, with the pole for the overhead wire. */
export const tram = (color, lower) =>
  pen('M0 -66L18 -90M-72 0H72', 3) +
  paint(color, 'M-62 -11V-58Q-62 -66 -50 -66H50Q62 -66 62 -58V-11Z') +
  tint(lower, box(-60, -32, 120, 20)) +
  pen('M-62 -32H62') +
  windows([-53, -29, -5, 19, 42], [-57], 15, 19, PALE_BLUE) +
  paint(YELLOW, disc(55, -22, 4.5)) +
  wheel(-34, 8) +
  wheel(34, 8);

/** Chicago's trains run on stilts. */
export const elevatedTrain =
  pen('M-76 -24L-62 0M-50 0L-36 -24M-14 -24L0 0M12 0L26 -24M48 -24L62 0', 4) +
  paint(GREEN, box(-84, -30, 168, 8)) +
  paint(GREY, 'M-80 -32V-74Q-80 -80 -72 -80H72Q80 -80 80 -74V-32Z') +
  tint(RED, box(-78, -46, 156, 6)) +
  tint(BLUE, box(-78, -40, 156, 5)) +
  windows([-72, -50, -12, 10, 50], [-72], 16, 18, PALE_BLUE) +
  paint(DARK_GREY, box(-30, -72, 13, 38) + box(30, -72, 13, 38));

export const bulletTrain =
  paint(WHITE, 'M-92 -10V-54H24Q66 -50 92 -18Q92 -10 84 -10Z') +
  tint(BLUE, 'M-91 -28H74L88 -18H-91Z') +
  paint(BLACK, 'M34 -50Q52 -46 62 -36H38Z') +
  windows([-82, -64, -46, -28, -10, 8], [-46], 11, 11, PALE_BLUE) +
  pen('M-96 0H96M-84 -4H84', 3);

/** A taxi with three wheels: tuk-tuk in Bangkok, bajaj in Jakarta. */
export const threeWheeler = (body, roof) =>
  paint(body, 'M-52 -12V-40H-10V-22H18L28 -48H40L55 -22V-12Z') +
  paint(roof, 'M-58 -70Q0 -90 42 -70L38 -62H-55Z') +
  pen('M-50 -62V-40M-12 -65V-40M35 -62L30 -45', 3.5) +
  tint(YELLOW, box(-50, -30, 38, 6)) +
  paint(YELLOW, disc(51, -27, 5)) +
  wheel(-32, 10) +
  wheel(40, 10);

/** Dhaka's painted cycle rickshaw. */
export const rickshaw =
  spokedWheel(-34, 20) +
  spokedWheel(56, 18) +
  paint(RED, 'M-62 -34H-10V-52H-18L-20 -42H-50L-54 -62H-62Z') +
  paint(TEAL, 'M-66 -60Q-70 -96 -34 -98Q-10 -96 -6 -78L-26 -76Q-46 -74 -52 -58Z') +
  pen('M-64 -74Q-50 -84 -28 -78M-52 -94Q-46 -84 -42 -76') +
  tint(GOLD, disc(-52, -40, 3) + disc(-38, -38, 3) + disc(-24, -38, 3)) +
  pen('M-10 -38L24 -18L56 -18L44 -52M24 -18L18 -46L46 -44M10 -48H26M36 -56H48', 3.5);

export const bicycle = (color, basket = '') =>
  spokedWheel(-36, 21) +
  spokedWheel(38, 21) +
  pen('M-36 -21L-14 -54L0 -21L28 -56L-14 -54M-36 -21H0M38 -21L26 -66', 7) +
  pen('M-36 -21L-14 -54L0 -21L28 -56L-14 -54M-36 -21H0M38 -21L26 -66', 3, color) +
  pen('M-14 -54L-17 -64M16 -70Q28 -72 30 -62', 3.5) +
  paint(BLACK, 'M-30 -66H-6Q-4 -72 -14 -71H-26Q-34 -72 -30 -66Z') +
  basket;
/** Two baguettes in a bicycle basket. */
export const baguettes =
  paint(SAND, 'M42 -66L56 -104Q64 -108 65 -100L53 -62ZM52 -62L72 -96Q81 -98 79 -90L62 -58Z') +
  pen('M52 -82l9 1M57 -94l7 2M65 -76l8 3') +
  paint(BROWN, 'M34 -66H72L66 -40H40Z') +
  pen('M36 -57H70M38 -48H68M48 -66V-40M58 -66V-40', 1.8);

export const scooter =
  paint(TEAL, 'M-52 -18Q-56 -50 -24 -50H-4L2 -18H22L34 -62L43 -60L36 -12H-20Z') +
  paint(TEAL, 'M26 -18Q44 -36 62 -18Z') +
  paint(BROWN, 'M-44 -50Q-44 -60 -32 -59H0Q6 -56 -2 -50Z') +
  pen('M38 -62L32 -76M22 -78H42', 4) +
  paint(YELLOW, disc(43, -66, 6)) +
  pen('M-44 -32H-14') +
  wheel(-34, 13) +
  wheel(46, 13);

export const sailingBoat = (hull, sailLeft, sailRight) =>
  pen('M0 -16V-112', 4) +
  paint(sailLeft, 'M-5 -24V-106Q-36 -66 -48 -24Z') +
  paint(sailRight, 'M6 -24V-92Q32 -60 40 -24Z') +
  paint(hull, 'M-54 -18H54L38 0H-38Z');
export const ferry = (hull, stripe) =>
  paint(WHITE, `${box(-50, -46, 96, 24)}${box(-30, -64, 54, 18)}`) +
  windows([-44, -26, -8, 10, 28], [-40], 12, 10, PALE_BLUE) +
  windows([-24, -6, 11], [-59], 9, 8, PALE_BLUE) +
  paint(hull, box(-10, -82, 16, 18)) +
  paint(hull, 'M-70 -24H76L56 0H-56Z') +
  tint(stripe, 'M-66 -18H69L65 -12H-61Z') +
  WATERLINE;
/** A junk with ribbed red sails. */
export const junk =
  pen('M-26 -18V-96M20 -18V-110', 4) +
  paint(RED, 'M-54 -30Q-58 -70 -34 -98L-10 -84Q-4 -54 -10 -30Z') +
  paint(RED, 'M0 -28Q-4 -80 18 -112L46 -94Q56 -58 48 -28Z') +
  pen('M-54 -46L-8 -44M-50 -64L-7 -58M-44 -82L-9 -72M1 -46L50 -44M4 -66L51 -60M9 -88L49 -78') +
  paint(BROWN, 'M-76 -38L-58 -24H52L74 -36L58 0H-50Z') +
  WATERLINE;
/** A canoe with an outrigger, used all over the Pacific. */
export const outriggerCanoe =
  paint(ORANGE, 'M-76 -30Q-60 -16 0 -16Q60 -16 76 -30Q66 0 0 0Q-66 0 -76 -30Z') +
  pen('M-34 -16L-26 6M30 -16L38 6', 3.5) +
  paint(BROWN, 'M-52 4H64Q70 8 64 12H-52Q-58 8 -52 4Z') +
  WATERLINE;
/** A plane on floats, Alaska's taxi. */
export const floatPlane =
  paint(RED, 'M-66 -46L-74 -76H-62L-46 -54L36 -58Q60 -52 60 -38Q56 -26 34 -26H-20Z') +
  paint(PALE_BLUE, 'M8 -57L14 -72H30L40 -57Z') +
  paint(YELLOW, 'M-26 -72H46V-82H-26Z') +
  pen('M0 -72L6 -40M28 -72L22 -40M-8 -28L-12 -12M28 -28L32 -12M62 -60V-20', 3.5) +
  paint(GREY, 'M-46 -12H56Q66 -12 62 -4Q56 0 46 0H-36Q-48 -2 -46 -12Z');
