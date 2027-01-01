/** Buildings, bridges and mountains. They stand on the origin and are at most 200 units wide, as phones show no more. */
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
  lettering,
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
  WHITE,
  YELLOW,
} from './pen.js';
import { palm, scallops, star, windows } from './props.js';

const bothSides = (drawing) => drawing + mirror(drawing);
const range = (count, from, step) => Array.from({ length: count }, (_, index) => from + index * step);
const columns = (positions, top, width, height, color = WHITE) =>
  paint(
    color,
    repeat(positions, (x) => box(x - width / 2, top, width, height)),
  );
const gable = (x, y, width, height) => `M${x - width / 2} ${y}L${x} ${y - height}L${x + width / 2} ${y}Z`;

// --- Pacific and Oceania ---
export const palms = place(-44, 0, palm(190, -14)) + place(34, 0, palm(238, 18));

/** A wide roof of thatch on posts, as in Kiribati. */
export const meetingHouse =
  columns([-66, -34, 0, 34, 66], -62, 9, 62, BROWN) +
  paint(
    SAND,
    'M-98 -56L-50 -148H50L98 -56Q84 -46 70 -56Q56 -46 42 -56Q28 -46 14 -56Q0 -46 -14 -56Q-28 -46 -42 -56Q-56 -46 -70 -56Q-84 -46 -98 -56Z',
  ) +
  pen('M-78 -66L-40 -140M-52 -66L-24 -140M-26 -66L-8 -140M0 -66V-140M26 -66L8 -140M52 -66L24 -140M78 -66L40 -140');

export const risingSun =
  pen(
    repeat([-80, -60, -40, -20, 0, 20, 40, 60, 80], (degrees) => {
      const angle = ((degrees - 90) * Math.PI) / 180;
      const [dx, dy] = [Math.cos(angle), Math.sin(angle)];
      return `M${(dx * 74).toFixed(1)} ${(-60 + dy * 74).toFixed(1)}L${(dx * 98).toFixed(1)} ${(-60 + dy * 98).toFixed(1)}`;
    }),
    6,
    GOLD,
  ) +
  paint(YELLOW, disc(0, -60, 60)) +
  pen('M2 -80q-14 -2 -12 -14q6 -14 20 -6q12 14 -2 28');

export const skyTower =
  paint(GREY, 'M-12 0L-6 -270H6L12 0Z') +
  paint(DARK_GREY, 'M-12 0L-34 0L-10 -58ZM12 0L34 0L10 -58Z') +
  paint(WHITE, 'M-34 -236H34L18 -200H-18Z') +
  paint(TEAL, box(-36, -250, 72, 14)) +
  paint(WHITE, box(-20, -272, 40, 14)) +
  paint(RED, 'M-4 -272L-2 -344H2L4 -272Z') +
  pen('M-26 -222H26M-21 -211H21M-10 -60H10M-9 -110H9M-8 -160H8');

/** The island volcano in front of Auckland. */
export const rangitoto =
  paint(GREEN, 'M-100 0Q-50 -18 -20 -60Q0 -70 20 -60Q50 -18 100 0Z') + pen('M-50 -12l10 -10M-8 -38l8 -10M36 -18l10 8');

export const bure =
  paint(SAND, box(-52, -62, 104, 62)) +
  pen('M-34 -62V0M34 -62V0M-52 -40H-16M16 -40H52') +
  paint(BROWN, arch(0, 0, 32, 50)) +
  paint(
    BROWN,
    'M-76 -56Q-30 -110 -20 -206H20Q30 -110 76 -56Q64 -48 50 -56Q38 -48 24 -56Q12 -48 0 -56Q-12 -48 -24 -56Q-38 -48 -50 -56Q-64 -48 -76 -56Z',
  ) +
  pen('M-54 -66Q-20 -120 -12 -196M-28 -66Q-8 -120 -4 -196M0 -66V-196M28 -66Q8 -120 4 -196M54 -66Q20 -120 12 -196') +
  pen('M-34 -208H34', 8) +
  paint(WHITE, disc(-36, -208, 5) + disc(36, -208, 5));

const shell = (d, ribs) => paint(WHITE, d) + pen(ribs, 1.8);
export const operaHouse =
  paint(PEACH, 'M-100 0V-26H100V0Z') +
  pen('M-98 -13H98') +
  paint(DARK_BLUE, 'M-84 -26V-44H86V-26Z') +
  shell('M-88 -34Q-90 -76 -46 -96Q-46 -56 -30 -34Z', 'M-74 -36Q-72 -72 -46 -96M-56 -36Q-56 -66 -46 -96') +
  shell('M-54 -34Q-48 -124 18 -152Q0 -84 12 -34Z', 'M-36 -36Q-30 -112 18 -152M-14 -36Q-14 -100 18 -152') +
  shell('M-4 -34Q8 -100 62 -120Q46 -70 54 -34Z', 'M12 -36Q20 -92 62 -120M30 -36Q32 -84 62 -120') +
  shell('M46 -34Q52 -74 92 -88Q82 -56 90 -34Z', 'M60 -36Q64 -70 92 -88M74 -36Q76 -64 92 -88');

export const harbourBridge =
  repeat([-60, -40, -20, 0, 20, 40, 60], (x) => pen(`M${x} -52V${-148 + (x * x) / 46}`, 2.6)) +
  paint(DARK_GREY, 'M-84 -40Q0 -262 84 -40L84 -62Q0 -222 -84 -62Z') +
  paint(DARK_GREY, 'M-84 -46Q-50 -148 0 -152Q50 -148 84 -46L78 -46Q46 -138 0 -140Q-46 -138 -78 -46Z') +
  pen(
    'M-70 -88L-60 -94L-52 -112L-42 -110L-32 -134L-20 -126L-10 -146L0 -140L10 -146L20 -126L32 -134L42 -110L52 -112L60 -94L70 -88',
  ) +
  paint(GREY, box(-100, -56, 200, 13)) +
  repeat(
    [-96, 70],
    (x) => paint(SAND, `${box(x, -104, 26, 104)}${box(x - 3, -112, 32, 9)}`) + pen(`M${x + 13} -96V-64`),
  ) +
  paint(RED, 'M0 -152V-176L20 -169L0 -162Z');

/** Brisbane's Story Bridge: two peaks, and a dip between them. */
export const storyBridge =
  paint(GREY, 'M-100 -50L-58 -142L-42 -142Q0 -66 42 -142L58 -142L100 -50V-62H-100Z') +
  tint(
    WHITE,
    'M-82 -64L-54 -124L-50 -64ZM-46 -64V-126Q-24 -92 -4 -90V-64ZM46 -64V-126Q24 -92 4 -90V-64ZM82 -64L54 -124L50 -64Z',
  ) +
  pen('M-82 -64L-54 -124L-50 -64M-46 -64V-126Q-24 -92 -4 -90V-64M46 -64V-126Q24 -92 4 -90V-64M82 -64L54 -124L50 -64') +
  pen('M-70 -64L-54 -96L-46 -96L-28 -64L-14 -92M70 -64L54 -96L46 -96L28 -64L14 -92') +
  paint(DARK_GREY, box(-100, -64, 200, 13)) +
  repeat([-50, 50], (x) => paint(SAND, `M${x - 13} 0L${x - 9} -52H${x + 9}L${x + 13} 0Z`));

export const ferrisWheel = (radius, cabin, spokes = 16) => {
  const centre = -radius - 22;
  const around = Array.from({ length: spokes }, (_, index) => {
    const angle = (index * 2 * Math.PI) / spokes;
    return [Math.cos(angle) * radius, centre + Math.sin(angle) * radius].map((value) => Number(value.toFixed(1)));
  });
  return (
    pen(`M0 ${centre}L${-radius * 0.5} 0M0 ${centre}L${radius * 0.5} 0`, 7) +
    pen(
      repeat(around, ([x, y]) => `M0 ${centre}L${x} ${y}`),
      1.5,
    ) +
    pen(disc(0, centre, radius), 5) +
    pen(disc(0, centre, radius - 9), 2) +
    paint(
      cabin,
      repeat(around, ([x, y]) => disc(x, y, 8)),
    ) +
    paint(WHITE, disc(0, centre, 9))
  );
};

/** Diamond Head, the crater behind Waikiki. */
export const diamondHead =
  paint(LIGHT_GREEN, 'M-104 0L-96 -46Q-60 -58 -44 -84L-24 -78Q10 -86 30 -104L52 -146L66 -136L104 0Z') +
  paint(BROWN, 'M-44 -84L-24 -78Q10 -86 30 -104L52 -146L66 -136L72 -112L56 -96L48 -74L30 -82L8 -62L-10 -70L-30 -60Z') +
  pen('M-70 -14Q-60 -36 -40 -42M-30 -10Q-20 -36 -4 -46M14 -10Q22 -38 36 -52M56 -10Q60 -44 70 -72') +
  repeat(
    [-84, -62, -38],
    (x) =>
      paint(WHITE, box(x, -40 + (x + 84) * 0.15, 16, 40 - (x + 84) * 0.15)) + windows([x + 4], [-32, -18], 7, 7, BLUE),
  );

export const rainbow =
  repeat(
    [
      [94, RED],
      [82, ORANGE],
      [70, YELLOW],
      [58, GREEN],
      [46, BLUE],
      [34, PURPLE],
    ],
    ([radius, color]) => paint(color, dome(0, 0, radius)),
  ) + paint(WHITE, dome(0, 0, 22));

/** An open Samoan house with a domed roof. */
export const fale =
  paint(GREY, 'M-86 0L-80 -14H80L86 0Z') +
  columns([-64, -38, -13, 13, 38, 64], -68, 8, 54, BROWN) +
  paint(
    SAND,
    'M-90 -62Q-74 -148 0 -152Q74 -148 90 -62Q76 -54 62 -62Q48 -54 32 -62Q16 -54 0 -62Q-16 -54 -32 -62Q-48 -54 -62 -62Q-76 -54 -90 -62Z',
  ) +
  pen('M-68 -70Q-54 -126 -12 -148M-38 -70Q-30 -122 -6 -148M0 -70V-150M38 -70Q30 -122 6 -148M68 -70Q54 -126 12 -148');

/** Steep green Mount Pioa above the harbour of Pago Pago. */
export const rainmaker =
  paint(GREEN, 'M-104 0Q-76 -60 -58 -88Q-40 -96 -26 -150Q-8 -182 10 -160Q20 -110 44 -96Q70 -80 104 0Z') +
  pen('M-60 -20Q-46 -60 -34 -70M-24 -40Q-18 -90 -4 -120M14 -30Q16 -70 10 -100M48 -24Q46 -54 36 -70') +
  paint(BLUE, 'M-40 -168q-16 -2 -14 -16q4 -14 20 -10q8 -16 26 -8q16 -10 26 6q20 -2 18 16q-2 14 -18 12Z') +
  pen('M-28 -158l-4 12M-8 -160l-4 12M12 -160l-4 12M30 -158l-4 12', 3.5, DARK_BLUE);

// --- Asia ---
export const seoulTower =
  paint(GREEN, 'M-100 0Q-60 -70 0 -76Q60 -70 100 0Z') +
  pen('M-60 -18l8 -14l8 14M-28 -36l8 -14l8 14M20 -34l8 -14l8 14M52 -14l8 -14l8 14') +
  paint(WHITE, 'M-9 -70L-6 -208H6L9 -70Z') +
  paint(WHITE, 'M-24 -194H24L16 -180H-16Z') +
  paint(BLUE, box(-27, -208, 54, 14)) +
  paint(WHITE, box(-23, -220, 46, 12)) +
  paint(DARK_GREY, box(-15, -236, 30, 16)) +
  paint(RED, 'M-5 -236L-3 -270H3L5 -236Z') +
  paint(WHITE, 'M-3 -270L-1 -318H1L3 -270Z');

const sweepingRoof = (y, width, height, color) =>
  paint(
    color,
    `M${-width / 2} ${y - 10}Q${-width * 0.32} ${y - 8} ${-width * 0.26} ${y - height}H${width * 0.26}Q${width * 0.32} ${y - 8} ${width / 2} ${y - 10}L${width * 0.44} ${y}H${-width * 0.44}Z`,
  ) +
  pen(
    repeat(
      [-0.18, -0.09, 0, 0.09, 0.18],
      (part) => `M${width * part} ${y - height + 4}L${width * part * 1.6} ${y - 5}`,
    ),
  );
export const palaceGate =
  paint(GREY, 'M-88 0L-82 -74H82L88 0Z') +
  pen('M-86 -38H-64M-40 -50H-22M22 -50H40M64 -38H86M-84 -56H84') +
  paint(BLACK, arch(-52, 0, 24, 40) + arch(0, 0, 34, 52) + arch(52, 0, 24, 40)) +
  columns([-62, -37, -12, 12, 37, 62], -108, 9, 34, RED) +
  tint(GREEN, box(-68, -114, 136, 9)) +
  sweepingRoof(-112, 196, 32, TEAL) +
  columns([-44, -15, 15, 44], -166, 8, 24, RED) +
  sweepingRoof(-164, 160, 34, TEAL) +
  paint(BLACK, box(-16, -158, 32, 13)) +
  pen('M-10 -151H10', 3, WHITE);

export const tokyoTower =
  paint(RED, 'M-62 0Q-20 -96 -8 -270H8Q20 -96 62 0H36Q0 -84 -36 0Z') +
  tint(WHITE, 'M-17 -150L-14 -178H14L17 -150ZM-11 -212L-9 -238H9L11 -212ZM-36 -60L-27 -84H27L36 -60Q0 -70 -36 -60Z') +
  pen(
    'M-42 -44L-10 -84L16 -114M42 -44L10 -84L-16 -114M-16 -140L12 -178M16 -140L-12 -178M-11 -196L9 -236M11 -196L-9 -236',
  ) +
  paint(WHITE, box(-30, -128, 60, 17)) +
  pen('M-26 -119H26', 3) +
  paint(WHITE, box(-15, -218, 30, 11)) +
  paint(RED, 'M-4 -270L-2 -340H2L4 -270Z');

/** Mount Fuji, wide and white on top. */
export const fuji =
  paint(BLUE, 'M-120 0Q-50 -60 -26 -160Q0 -168 26 -160Q50 -60 120 0Z') +
  paint(
    WHITE,
    'M-26 -160Q0 -168 26 -160Q34 -122 48 -92L32 -104L20 -82L4 -102L-12 -80L-26 -102L-48 -92Q-34 -122 -26 -160Z',
  );

export const torii =
  repeat(
    [-46, 46],
    (x) => paint(RED, `M${x - 9} 0L${x - 6} -132H${x + 6}L${x + 9} 0Z`) + paint(BLACK, box(x - 11, -13, 22, 13)),
  ) +
  paint(RED, box(-64, -106, 128, 13)) +
  paint(GOLD, box(-9, -134, 18, 28)) +
  paint(RED, 'M-80 -148Q0 -132 80 -148L74 -130Q0 -116 -74 -130Z') +
  paint(BLACK, 'M-88 -164Q0 -144 88 -164L82 -148Q0 -132 -82 -148Z');

export const pearlTower =
  paint(GREY, 'M-58 0L-18 -100H-9L-44 0ZM58 0L18 -100H9L44 0Z') +
  columns([-14, 0, 14], -226, 9, 226, GREY) +
  paint(PINK, disc(0, -104, 40)) +
  pen('M-39 -114H39M-39 -96H39M-22 -138L-10 -114L4 -143L14 -114L26 -134M-26 -74L-12 -96L0 -65L12 -96L26 -74') +
  paint(PINK, disc(0, -220, 27)) +
  pen('M-26 -226H26M-26 -214H26') +
  paint(PINK, disc(0, -270, 11)) +
  paint(RED, 'M-4 -281L-1 -350H1L4 -281Z');

/** The three towers of Pudong: Jin Mao, the "bottle opener" and the twisted Shanghai Tower. */
export const pudong =
  paint(PALE_BLUE, 'M34 0Q28 -150 42 -318Q58 -336 72 -318Q92 -150 92 0Z') +
  pen('M52 -322Q40 -240 74 -150Q88 -90 64 0M40 -270H78M37 -220H84M35 -170H88M34 -120H91M34 -70H92') +
  paint(BLUE, 'M-28 0L-20 -272H32L40 0Z') +
  paint(WHITE, 'M-12 -260H24L18 -226H-6Z') +
  pen('M-22 -206H34M-23 -176H35M-24 -146H36M-25 -116H37M-26 -86H38M-27 -56H39M-28 -26H40') +
  paint(SAND, 'M-90 0V-118H-84V-162H-78V-192H-70L-62 -230L-54 -192H-46V-162H-40V-118H-34V0Z') +
  pen('M-62 -230V-252M-84 -118H-40M-78 -162H-46M-78 0V-112M-62 0V-186M-46 0V-112');

const prang = (x, height, width) =>
  paint(
    WHITE,
    `M${x - width} 0L${x - width * 0.8} ${-height * 0.18}H${x - width * 0.68}L${x - width * 0.5} ${-height * 0.36}H${x - width * 0.38}Q${x - width * 0.3} ${-height * 0.8} ${x} ${-height}Q${x + width * 0.3} ${-height * 0.8} ${x + width * 0.38} ${-height * 0.36}H${x + width * 0.5}L${x + width * 0.68} ${-height * 0.18}H${x + width * 0.8}L${x + width} 0Z`,
  ) +
  tint(
    ORANGE,
    repeat([0.1, 0.27, 0.45, 0.6], (part) =>
      box(
        x - width * (part < 0.15 ? 0.78 : part < 0.3 ? 0.5 : 0.28),
        -height * part - 4,
        width * (part < 0.15 ? 1.56 : part < 0.3 ? 1 : 0.56),
        7,
      ),
    ),
  ) +
  tint(
    TEAL,
    repeat([0.53, 0.68], (part) => box(x - width * 0.24, -height * part - 2, width * 0.48, 5)),
  ) +
  pen(`M${x} ${-height}v-20M${x - 7} ${-height - 10}q7 8 14 0`, 3);
export const watArun = prang(-70, 130, 28) + prang(70, 130, 28) + prang(0, 270, 62) + paint(ORANGE, arch(0, 0, 24, 34));

const thaiRoof = (y, width, height) =>
  paint(ORANGE, gable(0, y, width, height)) +
  paint(GREEN, gable(0, y, width * 0.72, height * 0.72)) +
  pen(`M${-width / 2} ${y}q-10 2 -12 -10M${width / 2} ${y}q10 2 12 -10M0 ${y - height}q-4 -10 4 -18`, 4, GOLD);
/** The Grand Palace with its golden stupa. */
export const grandPalace =
  place(
    52,
    0,
    paint(GOLD, 'M-44 0V-14H-36V-28H-30Q-32 -86 -12 -96V-108H-9L0 -222L9 -108H12V-96Q32 -86 30 -28H36V-14H44V0Z') +
      pen('M-36 -14H36M-30 -28H30M-12 -96H12M-9 -108H9M-7 -130H7M-5 -150H5M-4 -170H4M-27 -58H27'),
  ) +
  place(
    -40,
    0,
    paint(WHITE, box(-44, -66, 88, 66)) +
      columns([-34, -14, 14, 34], -66, 7, 66, GOLD) +
      paint(DARK_RED, arch(0, 0, 18, 42)) +
      thaiRoof(-62, 118, 62) +
      thaiRoof(-92, 84, 66),
  );

export const monas =
  paint(GREY, 'M-62 0L-52 -16H52L62 0Z') +
  paint(WHITE, 'M-9 -56L-6 -262H6L9 -56Z') +
  paint(WHITE, 'M-58 -58Q-24 -44 -16 -16H16Q24 -44 58 -58V-72H-58Z') +
  pen('M0 -62V-250') +
  paint(WHITE, box(-20, -272, 40, 12)) +
  paint(GOLD, 'M-16 -272Q-28 -290 -12 -306Q-10 -298 -4 -298Q-8 -320 8 -338Q8 -322 18 -310Q28 -290 16 -272Z') +
  pen('M-4 -276q-6 -10 2 -18M8 -276q6 -12 0 -24');

/** A house with horn-shaped gables, as shown in Jakarta's park of Indonesian houses. */
export const gadangHouse =
  columns([-60, -30, 0, 30, 60], -28, 8, 28, BROWN) +
  paint(RED, 'M-76 -28L-82 -76H82L76 -28Z') +
  tint(GOLD, 'M-79 -52H79L78 -44H-78Z') +
  windows([-62, -34, 22, 50], [-72], 13, 18) +
  paint(BROWN, arch(0, -28, 20, 42)) +
  paint(
    DARK_GREY,
    'M-98 -152Q-80 -96 -40 -102L-34 -140Q-18 -104 0 -104Q18 -104 34 -140L40 -102Q80 -96 98 -152Q100 -84 84 -72H-84Q-100 -84 -98 -152Z',
  ) +
  pen(
    'M-78 -80Q-88 -100 -93 -126M-50 -80L-44 -98M-18 -80L-22 -108M18 -80L22 -108M50 -80L44 -98M78 -80Q88 -100 93 -126',
  );

/** Louis Kahn's parliament with large cut-out circles and triangles. */
export const parliamentOfDhaka =
  paint(GREY, `${box(-98, -98, 44, 98)}${box(54, -98, 44, 98)}`) +
  paint(GREY, box(-58, -128, 116, 128)) +
  paint(DARK_GREY, 'M-36 -128L-28 -146H28L36 -128Z') +
  tint(
    WHITE,
    repeat([-96, -66, -34], (y) => box(-96, y, 40, 3) + box(56, y, 40, 3) + box(-56, y - 8, 112, 3)),
  ) +
  paint(BLACK, disc(-76, -58, 15) + disc(76, -58, 15)) +
  paint(BLACK, `${gable(-32, -68, 36, 40)}${gable(32, -68, 36, 40)}`) +
  paint(BLACK, `${disc(0, -88, 14)}${box(-12, -48, 24, 48)}`) +
  paint(BLUE, 'M-104 0H104L98 14H-98Z') +
  pen('M-80 7q6 -6 12 0t12 0M-10 7q6 -6 12 0t12 0M50 7q6 -6 12 0t12 0', 2, WHITE);

/** The monument of the language martyrs: bent columns before a red sun. */
export const shaheedMinar = (() => {
  const frame = (x, width, height) =>
    pen(
      `M${x - width / 2} -16V${-height}M${x + width / 2} -16V${-height}M${x} -16V${-height}M${x - width / 2} ${-height}H${x + width / 2}`,
      9,
    ) +
    pen(
      `M${x - width / 2} -16V${-height}M${x + width / 2} -16V${-height}M${x} -16V${-height}M${x - width / 2} ${-height}H${x + width / 2}`,
      4,
      WHITE,
    );
  return (
    paint(RED, disc(0, -96, 40)) +
    frame(-76, 26, 84) +
    frame(76, 26, 84) +
    frame(-40, 28, 112) +
    frame(40, 28, 112) +
    pen('M-20 -16V-130L-26 -170H26L20 -130V-16M0 -16V-130M-20 -130H20M0 -130V-170', 10) +
    pen('M-20 -16V-130L-26 -170H26L20 -130V-16M0 -16V-130M-20 -130H20M0 -130V-170', 5, WHITE) +
    paint(DARK_RED, `${box(-100, -16, 200, 8)}${box(-104, -8, 208, 8)}`)
  );
})();

/** Kolkata's cantilever bridge: two tall towers, and the deck hangs between them. */
export const howrahBridge =
  paint(GREY, 'M-104 -52L-58 -170L-46 -170Q0 -96 46 -170L58 -170L104 -52V-64H-104Z') +
  tint(
    WHITE,
    'M-86 -66L-58 -142L-56 -66ZM-46 -66V-146Q-26 -112 -4 -108V-66ZM46 -66V-146Q26 -112 4 -108V-66ZM86 -66L58 -142L56 -66Z',
  ) +
  pen(
    'M-86 -66L-58 -142L-56 -66M-46 -66V-146Q-26 -112 -4 -108V-66H-46M46 -66V-146Q26 -112 4 -108V-66H46M86 -66L58 -142L56 -66',
  ) +
  pen(
    'M-74 -66L-57 -106M-46 -106L-30 -66L-18 -112M74 -66L57 -106M46 -106L30 -66L18 -112M-46 -126L-24 -66M46 -126L24 -66',
  ) +
  paint(DARK_RED, box(-104, -66, 208, 13)) +
  repeat([-52, 52], (x) => paint(SAND, box(x - 12, -52, 24, 52)));

export const victoriaMemorial =
  paint(WHITE, box(-98, -60, 196, 60)) +
  paint(WHITE, box(-40, -84, 80, 84)) +
  paint(BLUE, arch(0, 0, 32, 62) + repeat([-82, -62, 62, 82], (x) => arch(x, -6, 13, 36))) +
  repeat(
    [-88, 88],
    (x) =>
      paint(WHITE, `${box(x - 12, -92, 24, 92)}${dome(x, -92, 13)}`) +
      paint(BLUE, arch(x, -62, 10, 20)) +
      pen(`M${x} -105v-12`),
  ) +
  paint(WHITE, box(-26, -114, 52, 30)) +
  paint(
    BLUE,
    repeat([-16, 0, 16], (x) => arch(x, -88, 9, 20)),
  ) +
  paint(WHITE, 'M-34 -114Q-38 -160 0 -168Q38 -160 34 -114Z') +
  pen('M0 -166V-116M-12 -163Q-20 -140 -17 -116M12 -163Q20 -140 17 -116') +
  paint(WHITE, box(-7, -182, 14, 16)) +
  paint(BLACK, 'M-2 -182L-4 -204L-16 -210L0 -208L14 -218L4 -204L2 -182Z');

export const ascensionCathedral =
  paint(YELLOW, `${box(-66, -74, 132, 74)}${box(-26, -128, 52, 128)}`) +
  tint(WHITE, box(-64, -74, 128, 6) + box(-24, -94, 48, 6)) +
  paint(WHITE, arch(-46, -18, 16, 36) + arch(46, -18, 16, 36) + arch(0, -100, 16, 22)) +
  paint(DARK_RED, arch(0, 0, 24, 46)) +
  paint(TEAL, 'M-34 -126L0 -196L34 -126Z') +
  pen('M-20 -130L0 -190L20 -130M-26 -142L-12 -130M26 -142L12 -130M-16 -162L16 -136M16 -162L-16 -136') +
  repeat(
    [-50, 50],
    (x) =>
      paint(YELLOW, box(x - 13, -104, 26, 30)) +
      paint(RED, `M${x - 15} -104Q${x - 28} -126 ${x} -142Q${x + 28} -126 ${x + 15} -104Z`) +
      pen(`M${x - 18} -116L${x + 10} -134M${x - 10} -105L${x + 19} -121M${x} -142V-160M${x - 6} -153h12`, 2.6),
  ) +
  paint(GOLD, 'M-9 -192Q-18 -206 0 -218Q18 -206 9 -192Z') +
  pen('M0 -218V-240M-8 -231H8', 3.5);

/** Snowy Tian Shan with the cable car and the tower on Kok-Tobe. */
export const kokTobe =
  paint(GREEN, 'M-100 0Q-60 -60 -20 -64Q40 -60 100 0Z') +
  paint(WHITE, 'M-24 -62L-18 -210H-14L-8 -62Z') +
  paint(RED, box(-28, -140, 24, 12) + box(-26, -172, 20, 9)) +
  pen('M-16 -210V-252M-100 -40L100 -128', 3) +
  repeat(
    [20, 66],
    (x) =>
      pen(`M${x} ${-84 - x * 0.44}v14`, 3) +
      paint(RED, box(x - 13, -72 - x * 0.44, 26, 20)) +
      paint(PALE_BLUE, box(x - 8, -68 - x * 0.44, 16, 8)),
  );

export const burjKhalifa =
  paint(
    PALE_BLUE,
    'M-56 0V-60H-46V-96H-38V-136H-30V-178H-23V-220H-16V-262H-9V-304H-4L0 -366L4 -304H8V-282H14V-242H21V-200H28V-158H36V-116H44V-78H54V0Z',
  ) +
  tint(BLUE, 'M-8 0V-300H8V0Z') +
  pen(
    'M-8 0V-300M8 0V-300M-28 0V-172M28 0V-154M-46 0V-58M44 0V-76M-46 -40H44M-38 -80H44M-30 -120H36M-23 -160H28M-16 -200H21M-16 -240H14',
  );

export const burjAlArab =
  paint(GREY, 'M-70 0L-64 -12H72L78 0Z') +
  paint(WHITE, 'M-40 -12V-236Q62 -190 66 -12Z') +
  paint(BLUE, 'M-40 -12V-236Q-4 -218 20 -186L24 -12Z') +
  pen('M-38 -196L10 -198M-38 -160L36 -164M-38 -124L51 -128M-38 -88L60 -91M-38 -52L64 -54') +
  pen('M-40 -12V-286', 6) +
  paint(WHITE, 'M-40 -214L-76 -222Q-82 -216 -74 -210L-40 -202Z');

/** The leaning ring of the Museum of the Future. */
export const museumOfTheFuture =
  paint(GREEN, 'M-60 0Q-40 -18 0 -18Q40 -18 60 0Z') +
  `<path d="M-52 -62a52 48 0 1 0 104 0a52 48 0 1 0 -104 0ZM-22 -66a26 20 0 1 0 52 0a26 20 0 1 0 -52 0Z" fill="${GREY}" fill-rule="evenodd"/>` +
  pen('M-42 -60q10 -8 6 -20t12 -12M-34 -38q10 4 18 -2t16 10M34 -44q8 -8 8 -22M20 -98q12 4 16 12');

const minaret = (x, height) =>
  paint(WHITE, box(x - 6, -height, 12, height)) +
  paint(GREY, box(x - 9, -height * 0.55, 18, 6) + box(x - 9, -height * 0.8, 18, 6)) +
  paint(DARK_BLUE, `M${x - 8} ${-height}L${x} ${-height - 38}L${x + 8} ${-height}Z`);
export const blueMosque =
  minaret(-66, 168) +
  minaret(66, 168) +
  paint(GREY, 'M-50 -62Q-50 -100 0 -104Q50 -100 50 -62Z') +
  paint(BLUE, 'M-44 -100Q-40 -148 0 -152Q40 -148 44 -100Z') +
  paint(BLUE, dome(-46, -60, 24) + dome(46, -60, 24)) +
  paint(GREY, box(-80, -62, 160, 62)) +
  paint(
    YELLOW,
    repeat([-60, -36, 36, 60], (x) => arch(x, -14, 13, 30)) + repeat([-28, -10, 10, 28], (x) => arch(x, -80, 9, 15)),
  ) +
  paint(DARK_BLUE, arch(0, 0, 30, 50)) +
  pen('M0 -152V-164M-6 -172q0 10 8 10q-5 -5 0 -12', 3, GOLD) +
  minaret(-92, 138) +
  minaret(92, 138);

export const galataTower =
  paint(SAND, 'M-40 0L-36 -176H36L40 0Z') +
  pen('M-30 -24h14M8 -36h14M-26 -62h14M12 -76h14M-28 -104h14M6 -118h14M-22 -142h14') +
  paint(BLACK, arch(0, -46, 13, 24) + arch(-14, -84, 10, 20) + arch(16, -92, 10, 20) + arch(0, 0, 20, 30)) +
  paint(SAND, box(-42, -214, 84, 38)) +
  paint(
    YELLOW,
    repeat([-30, -15, 0, 15, 30], (x) => arch(x, -180, 10, 26)),
  ) +
  paint(DARK_BLUE, 'M-50 -212L0 -302L50 -212Z') +
  pen('M-26 -214L0 -294L26 -214M0 -302V-320') +
  paint(GOLD, disc(0, -322, 4));

// --- Africa ---
export const kicc =
  paint(SAND, 'M-98 0V-20H98V0Z') +
  paint(ORANGE, box(-34, -234, 68, 220)) +
  tint(
    DARK_RED,
    repeat(range(7, -28, 9), (x) => box(x, -230, 4, 212)),
  ) +
  paint(SAND, 'M-44 -234H44L36 -262H-36Z') +
  paint(ORANGE, 'M-26 -262L0 -284L26 -262Z') +
  pen('M0 -284V-318', 4) +
  paint(SAND, 'M36 -14L48 -70H84L96 -14Z') +
  paint(BROWN, 'M42 -70L66 -106L90 -70Z') +
  paint(SAND, box(-92, -44, 50, 32)) +
  windows([-86, -72, -58], [-36], 8, 12);

export const pyramids =
  paint(SAND, 'M-104 0L-62 -82L-20 0Z') +
  paint(ORANGE, 'M-62 -82L-20 0H-44Z') +
  paint(SAND, 'M30 0L66 -66L102 0Z') +
  paint(ORANGE, 'M66 -66L102 0H80Z') +
  paint(YELLOW, 'M-78 0L8 -158L94 0Z') +
  paint(ORANGE, 'M8 -158L94 0H46Z') +
  pen('M-64 -24H34M-52 -48H26M-38 -72H20M-24 -98H15M-10 -124H11M-30 -24V0M0 -24V0M-14 -48V-24M10 -72V-48');

export const sphinx =
  paint(SAND, 'M-76 0V-26Q-76 -46 -48 -46H8L14 -14H68Q76 -12 76 0Z') +
  pen('M-60 0Q-64 -26 -38 -26Q-20 -20 -22 0M14 -14V0M44 -12V0') +
  paint(YELLOW, 'M-8 -34L2 -84Q24 -100 46 -84L56 -34H40V-50H10V-34Z') +
  pen('M2 -74L-2 -40M46 -74L51 -40M4 -60H-3M44 -60H52', 3, DARK_BLUE) +
  paint(PEACH, 'M10 -74Q24 -84 38 -74V-52Q34 -40 24 -40Q14 -40 10 -52Z') +
  tint(BLACK, disc(18, -64, 2.5) + disc(30, -64, 2.5)) +
  pen('M24 -62v7h-3M18 -49q6 4 12 0', 2);

/** The lotus-shaped Cairo Tower. */
export const cairoTower =
  paint(SAND, 'M-20 0L-13 -246H13L20 0Z') +
  pen(
    repeat(
      range(11, 0, 22),
      (y) =>
        `M-${(18 - y * 0.025).toFixed(1)} -${y + 4}L${(18 - y * 0.03).toFixed(1)} -${y + 24}M${(18 - y * 0.025).toFixed(1)} -${y + 4}L-${(18 - y * 0.03).toFixed(1)} -${y + 24}`,
    ),
    2,
  ) +
  paint(ORANGE, 'M-13 -244L-36 -280L-20 -272L-12 -290L0 -274L12 -290L20 -272L36 -280L13 -244Z') +
  paint(SAND, box(-12, -304, 24, 24)) +
  pen('M0 -304V-346', 4) +
  paint(RED, disc(0, -346, 4));

// --- Europe ---
export const parthenon =
  paint(SAND, 'M-104 0L-92 -44L-70 -56H74L94 -40L104 0Z') +
  pen('M-84 -16l16 -18M-40 -10l10 -24M6 -14l14 -20M56 -12l12 -22') +
  place(
    0,
    -54,
    paint(WHITE, `${box(-82, -10, 164, 10)}${box(-76, -18, 152, 8)}`) +
      tint(PALE_BLUE, box(-66, -84, 132, 66)) +
      columns([-64, -43, -21, 0, 21, 43, 64], -86, 12, 68) +
      pen('M-64 -84V-20M-43 -84V-20M-21 -84V-20M0 -84V-20M21 -84V-20M43 -84V-20M64 -84V-20', 1.5) +
      paint(WHITE, box(-76, -102, 152, 16)) +
      paint(WHITE, gable(0, -102, 168, 42)) +
      tint(PEACH, gable(0, -108, 110, 26)),
  );

/** A whitewashed church with a blue dome. */
export const greekChurch =
  paint(WHITE, box(-52, -74, 84, 74)) +
  paint(WHITE, box(-32, -98, 44, 26)) +
  paint(BLUE, dome(-10, -98, 27)) +
  pen('M-10 -125V-146M-17 -138H-3M-24 -98Q-24 -116 -10 -124', 3) +
  paint(BLUE, arch(-10, 0, 26, 46) + arch(-38, -34, 11, 20) + arch(18, -34, 11, 20)) +
  paint(WHITE, 'M34 0V-118Q34 -142 54 -142Q74 -142 74 -118V0Z') +
  paint(PALE_BLUE, arch(54, -82, 22, 40)) +
  paint(GOLD, 'M46 -90Q46 -110 54 -110Q62 -110 62 -90Z') +
  paint(PINK, 'M-66 -16q-10 -18 6 -26q-6 -18 12 -22q10 14 2 26q8 14 -4 24Z');

const goldenDome = (x, y, radius) =>
  paint(
    GOLD,
    `M${x - radius * 0.7} ${y}Q${x - radius * 1.6} ${y - radius * 1.1} ${x} ${y - radius * 2}Q${x + radius * 1.6} ${y - radius * 1.1} ${x + radius * 0.7} ${y}Z`,
  ) +
  pen(
    `M${x} ${y - radius * 1.9}V${y}M${x - radius * 0.3} ${y - radius * 1.6}Q${x - radius * 0.9} ${y - radius * 0.8} ${x - radius * 0.35} ${y}`,
    1.8,
  ) +
  pen(`M${x} ${y - radius * 2}v${-radius}M${x - radius * 0.4} ${y - radius * 2.6}h${radius * 0.8}`, 3, GOLD);
/** Saint Michael's: light blue walls below golden domes. */
export const goldenDomedMonastery =
  paint(BLUE, `${box(-84, -84, 168, 84)}`) +
  tint(WHITE, `${repeat([-82, -50, -20, 14, 44, 76], (x) => box(x, -82, 6, 82))}${box(-82, -84, 164, 7)}`) +
  paint(WHITE, 'M-84 -84Q-62 -116 -40 -84ZM84 -84Q62 -116 40 -84ZM-36 -84Q0 -124 36 -84Z') +
  repeat(
    [-62, 62],
    (x) => paint(WHITE, box(x - 12, -134, 24, 34)) + paint(BLUE, arch(x, -104, 8, 22)) + goldenDome(x, -132, 20),
  ) +
  paint(WHITE, box(-20, -156, 40, 52)) +
  paint(BLUE, arch(-9, -112, 9, 30) + arch(9, -112, 9, 30)) +
  goldenDome(0, -154, 31) +
  paint(GOLD, arch(0, 0, 26, 48)) +
  paint(YELLOW, arch(-34, -26, 13, 32) + arch(34, -26, 13, 32) + arch(-66, -26, 12, 32) + arch(66, -26, 12, 32));

/** The steel Motherland statue with sword and shield. */
export const motherland =
  paint(GREEN, 'M-90 0Q-50 -38 0 -40Q50 -38 90 0Z') +
  paint(DARK_GREY, 'M-36 -32L-26 -84H26L36 -32Z') +
  pen('M-32 -50H32M-29 -66H29') +
  paint(GREY, 'M-22 -84Q-18 -140 -16 -170H16Q20 -140 24 -84Z') +
  pen('M-10 -88Q-8 -130 -6 -160M6 -88Q8 -130 6 -160M16 -90Q14 -120 12 -140') +
  paint(GREY, 'M-16 -166Q-22 -196 -12 -204H12Q22 -196 16 -166Z') +
  paint(GREY, 'M-12 -202L-46 -248L-38 -254L-4 -212ZM12 -202L44 -246L36 -252L4 -212Z') +
  paint(WHITE, 'M-45 -250L-49 -326L-43 -338L-37 -326L-38 -250Z') +
  pen('M-54 -254H-30', 5) +
  paint(GREY, 'M28 -248Q44 -256 60 -248V-284Q44 -292 28 -284Z') +
  pen('M44 -282V-256M37 -276V-262H51V-276') +
  paint(GREY, disc(0, -216, 13)) +
  pen('M-5 -216v1M5 -216v1M-4 -209q4 3 8 0', 2.6);

export const brandenburgGate =
  paint(SAND, `${box(-98, -10, 196, 10)}`) +
  tint(PALE_BLUE, box(-82, -100, 164, 90)) +
  columns([-82, -50, -17, 17, 50, 82], -102, 17, 92, SAND) +
  pen('M-82 -98V-14M-50 -98V-14M-17 -98V-14M17 -98V-14M50 -98V-14M82 -98V-14', 1.6) +
  paint(SAND, `${box(-98, -120, 196, 19)}${box(-88, -136, 176, 16)}${box(-44, -154, 88, 18)}`) +
  pen('M-78 -136V-120M-58 -136V-120M-38 -136V-120M-18 -136V-120M2 -136V-120M22 -136V-120M42 -136V-120M62 -136V-120') +
  paint(
    TEAL,
    repeat(
      [-34, -18, -2, 14],
      (x) =>
        `M${x} -154L${x + 2} -172L${x - 4} -184L${x + 6} -190L${x + 10} -178L${x + 12} -154L${x + 8} -164L${x + 5} -154Z`,
    ),
  ) +
  paint(TEAL, 'M24 -154Q22 -180 32 -182Q42 -180 42 -154Z') +
  paint(TEAL, disc(32, -190, 7)) +
  pen('M38 -184L44 -220M37 -214H51', 3.5);

export const berlinTvTower =
  paint(GREY, 'M-15 0L-7 -206H7L15 0Z') +
  paint(WHITE, 'M-15 0H-50L-38 -18H38L50 0Z') +
  paint(PALE_BLUE, disc(0, -230, 30)) +
  tint(DARK_BLUE, 'M-29 -234H29L29 -224H-29Z') +
  pen(
    'M-14 -256Q-18 -240 -17 -234M0 -259V-234M14 -256Q18 -240 17 -234M-15 -224Q-12 -210 -8 -203M15 -224Q12 -210 8 -203',
  ) +
  paint(RED, 'M-5 -259L-4 -282H4L5 -259ZM-3 -306L-2 -330H2L3 -306Z') +
  paint(WHITE, 'M-4 -282L-3 -306H3L4 -282ZM-2 -330L-1 -352H1L2 -330Z');

export const eiffelTower =
  paint(BROWN, 'M-78 0Q-34 -76 -10 -230L-5 -296H5L10 -230Q34 -76 78 0H46Q0 -84 -46 0Z') +
  tint(SAND, 'M-34 -88Q-30 -100 -26 -116H26Q30 -100 34 -88ZM-20 -142L-12 -196H12L20 -142Z') +
  pen(
    'M-62 -12L-32 -44L-46 -50M62 -12L32 -44L46 -50M-34 -90L-4 -116L26 -90M34 -90L4 -116L-26 -90M-20 -144L13 -170L-12 -196M20 -144L-13 -170L12 -196M-9 -220L7 -246M9 -220L-7 -246M-6 -254L5 -276',
  ) +
  pen('M-46 0Q0 -96 46 0') +
  paint(BROWN, `${box(-46, -86, 92, 13)}${box(-27, -142, 54, 11)}${box(-10, -302, 20, 9)}`) +
  pen('M0 -302V-330', 4) +
  paint(RED, 'M4 -330H24V-316H4Z') +
  tint(BLUE, box(4, -329, 7, 12)) +
  tint(WHITE, box(11, -329, 6, 12));

export const arcDeTriomphe =
  paint(SAND, `${box(-76, -158, 152, 158)}${box(-82, -138, 164, 10)}${box(-80, -172, 160, 15)}`) +
  paint(PALE_BLUE, arch(0, 0, 54, 106)) +
  paint(YELLOW, box(-68, -74, 28, 56) + box(40, -74, 28, 56)) +
  pen(
    'M-62 -24q-2 -24 8 -36q12 14 8 36M46 -24q-2 -24 8 -36q12 14 8 36M-27 -84Q-36 -110 -62 -112M27 -84Q36 -110 62 -112',
  ) +
  pen('M-66 -150H-50M-40 -150H-24M-14 -150H2M12 -150H28M38 -150H54') +
  tint(BLUE, box(-12, -98, 8, 34)) +
  tint(WHITE, box(-4, -98, 8, 34)) +
  tint(RED, box(4, -98, 8, 34)) +
  pen(box(-12, -98, 24, 34), 1.8);

export const puertaDeAlcala =
  paint(GREY, `${box(-98, -94, 196, 94)}${box(-102, -106, 204, 13)}`) +
  paint(GREY, `${box(-36, -140, 72, 36)}`) +
  paint(GREY, 'M-42 -138Q0 -168 42 -138Z') +
  paint(
    PALE_BLUE,
    arch(0, 0, 36, 76) + arch(-46, 0, 30, 66) + arch(46, 0, 30, 66) + box(-90, -46, 18, 46) + box(72, -46, 18, 46),
  ) +
  columns([-67, -24, 24, 67], -94, 8, 94, WHITE) +
  columns([-95, 95], -94, 6, 94, WHITE) +
  pen('M-14 -122H14M-8 -115H8', 3) +
  paint(
    WHITE,
    repeat([-82, -58, 58, 82], (x) => `M${x - 7} -106Q${x - 7} -128 ${x} -130Q${x + 7} -128 ${x + 7} -106Z`),
  );

/** The two office blocks of the Plaza de Castilla lean towards each other. */
export const leaningTowers = bothSides(
  paint(BLUE, 'M-98 0L-62 -210H-18L-54 0Z') +
    pen(
      'M-93 -30L-49 -32M-88 -60L-44 -62M-83 -90L-39 -92M-78 -120L-34 -122M-72 -150L-28 -152M-67 -180L-23 -182M-76 0L-40 -210',
    ) +
    pen('M-96 -4L-20 -206M-54 -4L-61 -206', 4.5, RED),
);

export const colosseum =
  paint(SAND, 'M-98 0V-104Q-96 -118 -60 -122L-52 -148Q0 -160 46 -150L62 -118L88 -112L98 -76V0Q0 14 -98 0Z') +
  tint(ORANGE, 'M62 -116L88 -110L96 -76V-2L74 2Z') +
  pen('M-96 -72Q0 -60 97 -72M-97 -38Q0 -24 97 -38M-62 -120Q0 -108 64 -116') +
  paint(
    BROWN,
    repeat(
      [-82, -58, -33, -8, 17, 42, 66, 84],
      (x) => arch(x, 2 - Math.abs(x) * 0.05, 14, 24) + arch(x, -38 - Math.abs(x) * 0.08 + 4, 14, 22),
    ) + repeat([-82, -58, -33, -8, 17, 42, 66], (x) => arch(x, -70 - Math.abs(x) * 0.08 + 2, 13, 22)),
  ) +
  tint(
    BROWN,
    repeat([-40, -18, 4, 26], (x) => box(x, -138, 7, 10)),
  );

export const stPeters =
  paint(SAND, `${box(-94, -72, 188, 72)}${box(-98, -82, 196, 11)}`) +
  columns([-84, -56, -32, -14, 14, 32, 56, 84], -72, 9, 72) +
  paint(
    BROWN,
    `${box(-8, -46, 16, 46)}${box(-76, -40, 12, 40)}${box(64, -40, 12, 40)}${box(-48, -40, 9, 40)}${box(39, -40, 9, 40)}`,
  ) +
  paint(SAND, gable(0, -80, 84, 26)) +
  paint(SAND, box(-36, -128, 72, 30)) +
  columns([-30, -15, 0, 15, 30], -128, 6, 28) +
  paint(BLUE, 'M-40 -128Q-42 -188 0 -196Q42 -188 40 -128Z') +
  pen('M0 -194V-130M-14 -192Q-26 -160 -23 -130M14 -192Q26 -160 23 -130') +
  paint(SAND, box(-9, -216, 18, 22)) +
  paint(BLUE, dome(0, -216, 10)) +
  paint(GOLD, disc(0, -231, 5)) +
  pen('M0 -236V-254M-7 -247H7', 3.5) +
  paint(BLUE, dome(-64, -82, 15) + dome(64, -82, 15));

const GABLES = {
  step: (x, y, width) =>
    `M${x} ${y}v-14h${width * 0.18}v-14h${width * 0.16}v-14h${width * 0.32}v14h${width * 0.16}v14h${width * 0.18}v14Z`,
  bell: (x, y, width) =>
    `M${x} ${y}Q${x + width * 0.3} ${y - 6} ${x + width * 0.28} ${y - 36}Q${x + width / 2} ${y - 56} ${x + width * 0.72} ${y - 36}Q${x + width * 0.7} ${y - 6} ${x + width} ${y}Z`,
  point: (x, y, width) => `M${x} ${y}L${x + width / 2} ${y - 46}L${x + width} ${y}Z`,
};
const canalHouse = ([x, width, height, color, gableName]) =>
  paint(color, box(x, -height, width, height)) +
  paint(color, GABLES[gableName](x, -height, width)) +
  tint(WHITE, box(x + 2, -height - 2, width - 4, 5)) +
  pen(`M${x + width / 2} ${-height - 40}v-10h10`, 3) +
  paint(
    PALE_BLUE,
    repeat(
      range(Math.floor((height - 46) / 34), -height + 12, 34),
      (y) => box(x + 6, y, width / 2 - 9, 22) + box(x + width / 2 + 3, y, width / 2 - 9, 22),
    ),
  ) +
  paint(WHITE, disc(x + width / 2, -height - 18, 5)) +
  paint(GREEN, arch(x + width / 2, 0, 15, 30));
export const canalHouses = repeat(
  [
    [-98, 48, 142, DARK_RED, 'step'],
    [-50, 46, 170, BROWN, 'bell'],
    [-4, 52, 148, BLACK, 'step'],
    [48, 48, 164, ORANGE, 'point'],
  ],
  canalHouse,
);

export const windmill =
  paint(BROWN, 'M-46 0L-26 -124H26L46 0Z') +
  pen('M-40 -36H40M-35 -66H35M-30 -96H30') +
  paint(GREEN, 'M-30 -122Q-28 -156 0 -158Q28 -156 30 -122Z') +
  paint(WHITE, box(-54, -52, 108, 9)) +
  pen('M-50 -52V-62H50V-52', 2.4) +
  paint(RED, arch(0, 0, 22, 34)) +
  paint(YELLOW, box(-20, -90, 14, 18) + box(7, -90, 14, 18)) +
  repeat(
    [20, 110, 200, 290],
    (angle) =>
      `<g transform="translate(0 -138) rotate(${angle})">${paint(WHITE, box(0, -100, 23, 80))}${pen('M0 0V-104M0 -84H23M0 -68H23M0 -52H23M0 -36H23M11 -100V-20', 2)}${pen('M0 0V-104', 4.5)}</g>`,
  ) +
  paint(GOLD, disc(0, -138, 7));

export const palaceOfCulture =
  paint(
    SAND,
    `${box(-90, -76, 180, 76)}${box(-58, -112, 116, 112)}${box(-34, -232, 68, 232)}${box(-24, -258, 48, 26)}`,
  ) +
  paint(SAND, 'M-16 -258L0 -310L16 -258Z') +
  pen('M0 -310V-356', 4) +
  paint(GOLD, disc(0, -312, 4)) +
  repeat([-34, 34, -58, 58, -90, 90], (x) => {
    const y = Math.abs(x) === 34 ? -232 : Math.abs(x) === 58 ? -112 : -76;
    return paint(SAND, `M${x - 6} ${y}L${x} ${y - 24}L${x + 6} ${y}Z`);
  }) +
  pen(
    repeat([-22, -11, 0, 11, 22], (x) => `M${x} -192V-20`) +
      repeat([-78, -68, 68, 78], (x) => `M${x} -62V-14`) +
      repeat([-48, 48], (x) => `M${x} -98V-14`),
  ) +
  paint(WHITE, disc(0, -212, 15)) +
  pen('M0 -222V-212H7') +
  paint(BROWN, arch(0, 0, 24, 30));

const townHouse = (x, width, height, color, roof) =>
  paint(color, box(x, -height, width, height)) +
  paint(roof, `M${x - 4} ${-height}L${x + width / 2} ${-height - 38}L${x + width + 4} ${-height}Z`) +
  windows([x + 6, x + width - 16], range(Math.floor((height - 30) / 30), -height + 10, 30), 10, 17) +
  paint(BROWN, arch(x + width / 2, 0, 13, 24));
/** King Sigismund on his column in front of the old town. */
export const sigismundColumn =
  townHouse(-98, 44, 118, GREEN, RED) +
  townHouse(-54, 42, 138, YELLOW, DARK_RED) +
  townHouse(16, 42, 128, PINK, RED) +
  townHouse(58, 42, 112, BLUE, DARK_RED) +
  paint(GREY, `${box(-26, -20, 52, 20)}${box(-18, -48, 36, 28)}`) +
  paint(PEACH, 'M-9 -48L-7 -206H7L9 -48Z') +
  paint(GREY, `${box(-14, -216, 28, 11)}`) +
  paint(DARK_GREY, 'M-10 -216Q-14 -246 -6 -252H6Q14 -246 10 -216Z') +
  paint(DARK_GREY, disc(0, -260, 8)) +
  paint(GOLD, 'M-8 -266L-8 -276L-3 -270L0 -278L3 -270L8 -276L8 -266Z') +
  pen('M-10 -240L-22 -232M-22 -214V-280M-28 -270H-16', 4) +
  pen('M10 -240L24 -250', 4);

export const londonEye = ferrisWheel(92, BLUE, 20);

export const towerBridge =
  pen('M-104 -44Q-80 -52 -58 -124M104 -44Q80 -52 58 -124', 5, BLUE) +
  pen('M-94 -40V-52M-84 -40V-64M-74 -40V-84M94 -40V-52M84 -40V-64M74 -40V-84', 2.4) +
  paint(BLUE, box(-46, -130, 92, 15)) +
  pen('M-40 -116L-28 -129L-16 -116L-4 -129L8 -116L20 -129L32 -116') +
  paint(DARK_BLUE, box(-104, -44, 208, 11)) +
  repeat(
    [-46, 46],
    (x) =>
      paint(GREY, box(x - 24, -33, 48, 33)) +
      paint(SAND, box(x - 19, -152, 38, 120)) +
      paint(BLACK, arch(x, -44, 20, 34)) +
      paint(
        YELLOW,
        arch(x - 8, -96, 8, 18) + arch(x + 8, -96, 8, 18) + arch(x - 8, -132, 8, 14) + arch(x + 8, -132, 8, 14),
      ) +
      paint(
        SAND,
        `M${x - 22} -148V-172L${x - 17} -186L${x - 12} -172V-148ZM${x + 22} -148V-172L${x + 17} -186L${x + 12} -172V-148Z`,
      ) +
      paint(DARK_BLUE, `M${x - 13} -152L${x} -204L${x + 13} -152Z`) +
      pen(`M${x} -204v-14`, 3),
  );

/** The black and white city gates of Ponta Delgada. */
export const cityGates =
  paint(WHITE, `${box(-92, -112, 184, 112)}`) +
  paint(WHITE, 'M-36 -112Q-34 -148 0 -152Q34 -148 36 -112Z') +
  tint(
    BLACK,
    `${box(-92, -116, 184, 9)}${box(-92, -102, 8, 102)}${box(84, -102, 8, 102)}${box(-34, -102, 8, 102)}${box(26, -102, 8, 102)}`,
  ) +
  repeat([-59, 0, 59], (x) => paint(DARK_GREY, arch(x, 0, 48, 92)) + paint(LIGHT_GREEN, arch(x, 0, 34, 80))) +
  paint(GOLD, disc(0, -130, 10)) +
  pen('M0 -152V-172M-7 -164H7', 3.5) +
  paint(BLACK, `M-92 -116L-84 -140L-76 -116ZM92 -116L84 -140L76 -116Z`);

/** Sete Cidades: a crater with one blue and one green lake. */
export const craterLakes =
  paint(GREEN, 'M-104 0Q-88 -84 -56 -98Q-30 -70 0 -74Q34 -72 54 -106Q92 -90 104 0Z') +
  paint(LIGHT_GREEN, 'M-76 -18Q-66 -54 0 -56Q66 -54 78 -18Q0 6 -76 -18Z') +
  paint(BLUE, 'M-62 -22Q-52 -44 -4 -46L-2 -14Q-40 -10 -62 -22Z') +
  paint(TEAL, 'M6 -46Q52 -44 62 -22Q40 -10 4 -14Z') +
  pen('M-80 -58l10 -12M70 -64l8 12M-46 -30q6 -5 12 0M22 -30q6 -5 12 0');

export const lighthouse =
  paint(DARK_GREY, 'M-50 0Q-46 -22 -24 -24H26Q48 -20 52 0Z') +
  paint(WHITE, 'M-24 -20L-15 -152H15L24 -20Z') +
  tint(RED, 'M-22 -44L-20 -72H20L22 -44ZM-18 -98L-16 -126H16L18 -98Z') +
  paint(BLACK, box(-22, -160, 44, 9)) +
  paint(YELLOW, box(-12, -184, 24, 24)) +
  paint(RED, 'M-16 -184Q0 -208 16 -184Z') +
  pen('M-20 -176L-62 -192M-20 -168L-64 -160M20 -176L62 -192M20 -168L64 -160', 4.5, GOLD);

// --- South America ---
/** The finger-shaped rock of Fernando de Noronha and the Two Brothers in the sea. */
export const morroDoPico =
  paint(GREEN, 'M-104 0Q-70 -62 -34 -70L30 -74Q64 -60 104 0Z') +
  paint(
    DARK_GREY,
    'M-36 -62Q-34 -110 -24 -150Q-22 -184 -4 -196Q14 -198 18 -168Q16 -140 28 -112Q34 -86 36 -64Q0 -50 -36 -62Z',
  ) +
  pen('M-16 -84Q-14 -130 -6 -160M4 -76Q6 -112 2 -140M18 -84Q18 -100 12 -116') +
  paint(
    LIGHT_GREEN,
    'M-50 -40q-16 -2 -12 -14q12 -14 24 -2q12 -6 16 6q0 12 -28 10ZM44 -28q-14 -2 -10 -12q12 -12 22 -2q12 -4 14 6q0 10 -26 8Z',
  );
export const twoBrothers =
  paint(DARK_GREY, 'M-62 0Q-58 -62 -38 -72Q-22 -66 -16 0ZM-6 0Q0 -52 22 -62Q44 -52 52 0Z') +
  tint(GREEN, 'M-48 -60Q-38 -72 -28 -58Q-38 -48 -48 -60ZM10 -50Q22 -62 34 -48Q22 -40 10 -50Z') +
  pen('M-80 0q8 -10 16 0t16 0t16 0t16 0t16 0t16 0t16 0t16 0t16 0', 3.5, DARK_BLUE);

/** São Paulo's museum of art hangs from two red beams. */
export const masp =
  paint(GREY, box(-98, -10, 196, 10)) +
  paint(PALE_BLUE, box(-82, -92, 164, 50)) +
  pen('M-62 -92V-42M-41 -92V-42M-20 -92V-42M0 -92V-42M20 -92V-42M41 -92V-42M62 -92V-42M-82 -68H82') +
  paint(RED, 'M-98 -10V-122H98V-10H84V-106H-84V-10Z');
export const altinoArantes =
  paint(WHITE, 'M-58 0V-110H-46V-170H-34V-214H-22V-242H22V-214H34V-170H46V-110H58V0Z') +
  windows([-26, -10, 6, 20], [-200, -172, -144, -116], 7, 14, BLUE) +
  paint(WHITE, box(-12, -264, 24, 22)) +
  pen('M0 -264V-292', 4);
export const cableBridge =
  pen(
    repeat([-100, -84, -68, -52, -36], (x) => `M-14 ${-214 - (x + 36) * 0.9}L${x} -46`) +
      repeat([100, 84, 68, 52, 36], (x) => `M14 ${-214 + (x - 36) * 0.9}L${x} -46`),
    3,
    GOLD,
  ) +
  paint(GREY, 'M-40 0L10 -236H24L-24 0Z') +
  paint(GREY, 'M40 0L-10 -236H-24L24 0Z') +
  paint(GREY, 'M-104 -34Q0 -62 104 -34V-48Q0 -76 -104 -48Z') +
  paint(RED, disc(-17, -240, 4) + disc(17, -240, 4));

export const obelisk =
  paint(WHITE, 'M-17 0L-12 -234L0 -262L12 -234L17 0Z') +
  pen('M-12 -234H12M2 -230V-4') +
  tint(BLACK, box(-5, -222, 4, 9)) +
  paint(GREY, box(-28, -10, 56, 10));
/** The painted tin houses of La Boca. */
export const laBoca =
  paint(BLUE, box(-50, -118, 52, 118)) +
  paint(YELLOW, box(2, -96, 50, 96)) +
  paint(RED, box(-54, -126, 60, 10)) +
  paint(GREEN, box(-2, -104, 58, 10)) +
  pen('M-40 -114V-4M-30 -114V-4M-20 -114V-4M-10 -114V-4M12 -92V-4M22 -92V-4M32 -92V-4M42 -92V-4', 1.2) +
  paint(RED, box(-42, -104, 15, 24) + box(-19, -104, 15, 24)) +
  paint(GREEN, box(10, -82, 15, 24) + box(31, -82, 15, 24)) +
  paint(ORANGE, `${box(-48, -72, 50, 8)}${box(-34, -38, 20, 38)}`) +
  paint(DARK_BLUE, box(18, -38, 20, 38)) +
  pen('M-46 -72V-60M-36 -72V-60M-26 -72V-60M-16 -72V-60M-6 -72V-60M-48 -60H2', 2.4);
export const womansBridge =
  pen('M-58 -166L-34 -34M-56 -160L-14 -34M-53 -152L6 -34M-50 -144L26 -34M-47 -136L46 -34M-44 -126L66 -34', 2.2) +
  paint(WHITE, 'M-16 -22L-74 -184Q-60 -172 -50 -150L8 -34Z') +
  paint(WHITE, 'M-102 -38H102V-22H-102Z') +
  pen('M-98 -48H98M-90 -48V-38M-66 -48V-38M-42 -48V-38M30 -48V-38M54 -48V-38M78 -48V-38', 2) +
  paint(GREY, box(-16, -22, 28, 22) + box(-88, -22, 12, 22) + box(76, -22, 12, 22));

// --- North and Central America ---
export const snowyMountains =
  paint('#93a7b8', 'M-90 0L-44 -96L-26 -70L8 -150L46 -66L58 -82L96 0Z') +
  paint(WHITE, 'M8 -150L-12 -104L0 -112L8 -96L18 -112L28 -104ZM-44 -96L-56 -70L-46 -78L-38 -68L-26 -70Z') +
  pen('M-60 -20L-46 -48M-12 -30L0 -66M30 -20L40 -42M66 -18L62 -44');
/** A sentry box of the fortress of San Juan. */
export const sentryBox =
  paint(SAND, 'M-100 0V-66H46L70 0Z') +
  pen('M-98 -44H50M-98 -22H58M-70 -66V-44M-34 -66V-44M4 -66V-44M-84 -44V-22M-50 -44V-22M-14 -44V-22M22 -44V-22') +
  paint(SAND, 'M-6 -50L8 -74H56L44 -34Q24 -18 -6 -50Z') +
  paint(SAND, box(2, -138, 56, 66)) +
  paint(SAND, box(-4, -146, 68, 10)) +
  paint(SAND, 'M2 -146Q4 -184 30 -188Q56 -184 58 -146Z') +
  paint(SAND, disc(30, -194, 7)) +
  paint(BLACK, box(24, -124, 12, 32)) +
  pen('M8 -84H52') +
  paint(
    SAND,
    repeat([-100, -72, -44], (x) => box(x, -82, 18, 16)),
  );
export const oldSanJuan = repeat(
  [
    [-98, 48, 128, BLUE],
    [-50, 50, 146, PINK],
    [0, 48, 132, YELLOW],
    [48, 50, 150, TEAL],
  ],
  ([x, width, height, color]) =>
    paint(color, box(x, -height, width, height)) +
    paint(WHITE, box(x - 2, -height - 8, width + 4, 10)) +
    paint(WHITE, arch(x + 14, -height + 54, 14, 38) + arch(x + width - 14, -height + 54, 14, 38)) +
    pen(`M${x + 14} ${-height + 18}v36M${x + width - 14} ${-height + 18}v36`, 1.6) +
    paint(BROWN, box(x + 3, -height + 54, width - 6, 5)) +
    pen(
      repeat(range(5, x + 6, (width - 12) / 4), (barX) => `M${barX} ${-height + 54}v-14`) +
        `M${x + 5} ${-height + 40}h${width - 10}`,
      1.8,
    ) +
    paint(BROWN, arch(x + width / 2, 0, 18, 44)),
);

export const empireState =
  paint(
    GREY,
    'M-54 0V-58H-44V-96H-36V-206H-28V-232H-18V-252H-10L-6 -288H6L10 -252H18V-232H28V-206H36V-96H44V-58H54V0Z',
  ) +
  pen('M-26 -202V-8M-15 -228V-8M-5 -248V-8M5 -248V-8M15 -228V-8M26 -202V-8M-44 -54V-6M44 -54V-6') +
  paint(RED, box(-18, -246, 36, 7)) +
  pen('M0 -288V-342', 5);
export const chryslerBuilding =
  paint(WHITE, 'M-26 0V-176H26V0Z') +
  windows([-19, -4, 11], range(6, -164, 27), 8, 15, BLUE) +
  paint(GREY, 'M-24 -176Q-22 -214 -8 -232L0 -290L8 -232Q22 -214 24 -176Z') +
  pen(
    'M-16 -178Q-14 -198 0 -200Q14 -198 16 -178M-13 -198Q-10 -214 0 -216Q10 -214 13 -198M-9 -216Q-6 -230 0 -231Q6 -230 9 -216',
  ) +
  tint(YELLOW, `${gable(-7, -182, 7, 11)}${gable(7, -182, 7, 11)}${gable(0, -203, 7, 9)}`);

export const statueOfLiberty =
  paint(SAND, 'M-58 0L-48 -22H48L58 0Z') +
  paint(SAND, 'M-32 -22L-26 -92H26L32 -22Z') +
  pen('M-28 -82H28M-29 -36H29M-12 -74V-44M0 -74V-44M12 -74V-44') +
  paint(TEAL, 'M-26 -92Q-22 -150 -18 -186Q0 -198 18 -186Q24 -150 28 -92Z') +
  pen('M-14 -96Q-10 -140 8 -182M0 -96Q4 -130 16 -164M14 -96Q18 -116 22 -136M-20 -110Q-16 -150 -10 -176') +
  paint(TEAL, 'M-16 -178L-38 -244L-28 -250L-4 -192Z') +
  paint(GOLD, 'M-44 -256H-22L-26 -244H-40Z') +
  paint(ORANGE, 'M-42 -256Q-48 -272 -32 -290Q-32 -276 -24 -270Q-20 -262 -24 -256Z') +
  paint(TEAL, 'M12 -184Q34 -176 38 -152L16 -150Z') +
  paint(WHITE, 'M24 -180L44 -174L36 -138L17 -145Z') +
  paint(TEAL, disc(2, -206, 15)) +
  paint(TEAL, 'M-16 -212L-24 -232L-9 -222L-7 -242L2 -224L12 -242L13 -221L28 -230L19 -211Q2 -222 -16 -212Z') +
  pen('M-4 -206v2M8 -206v2M-2 -197q4 3 8 0', 2.6);

export const willisTower =
  paint(BLACK, 'M-44 0V-186H-30V-232H-16V-286H18V-252H32V-206H46V0Z') +
  windows([-38, -24, -10, 4, 18, 32], [-166, -142, -118, -94, -70, -46], 8, 13) +
  windows([-10, 4], [-270, -246, -222, -198], 8, 13) +
  paint(WHITE, 'M-12 -286L-10 -352H-7L-5 -286ZM7 -286L9 -352H12L14 -286Z');
/** The "corn cob" towers of Marina City. */
export const marinaCity = repeat(
  [-28, 28],
  (x) =>
    paint(SAND, box(x - 22, -198, 44, 198)) +
    pen(
      repeat(range(10, -190, 15), (y) => scallops(x - 21, x + 21, y, 10.5)),
      2,
    ) +
    tint(DARK_GREY, box(x - 20, -38, 40, 36)) +
    paint(WHITE, box(x - 10, -210, 20, 12)),
);
/** Cloud Gate, known as the Bean. */
export const theBean =
  paint(
    PALE_BLUE,
    'M-84 -8Q-100 -84 -34 -92Q24 -98 66 -80Q100 -58 84 -8Q70 2 50 -8Q28 -34 0 -34Q-28 -34 -50 -8Q-70 2 -84 -8Z',
  ) +
  paint(
    BLUE,
    'M-62 -48V-62H-54V-72H-46V-58H-38V-78H-28V-62H-20V-70H-10V-54H-2V-74H8V-58H18V-68H26V-56H36V-64H46V-50Q-8 -64 -62 -48Z',
  ) +
  pen('M-76 -40Q-76 -72 -48 -82', 4, WHITE) +
  paint(GREY, 'M-100 0H100V10H-100Z');

export const angelOfIndependence =
  paint(GREY, `${box(-56, -12, 112, 12)}${box(-42, -24, 84, 12)}${box(-24, -62, 48, 38)}`) +
  paint(SAND, 'M-10 -62L-8 -236H8L10 -62Z') +
  pen('M-10 -92H10M-9 -126H9M-9 -160H9M-9 -194H9') +
  paint(SAND, box(-17, -248, 34, 13)) +
  paint(GOLD, 'M-4 -274Q-34 -310 -46 -296Q-40 -270 -6 -262ZM4 -274Q34 -310 46 -296Q40 -270 6 -262Z') +
  paint(GOLD, 'M-11 -248Q-8 -280 0 -286Q8 -280 11 -248Z') +
  paint(GOLD, disc(0, -292, 7)) +
  pen('M4 -280L18 -316M12 -318a8 8 0 1 0 14 0a8 8 0 1 0 -14 0', 3.5, GOLD);
export const popocatepetl =
  paint(GREY, 'M6 -168q-20 -12 -2 -26q-14 -24 14 -30q22 -18 34 4q22 6 8 26q4 22 -18 20Z') +
  paint(PURPLE, 'M-116 0Q-50 -50 -22 -146Q0 -154 24 -146Q50 -50 116 0Z') +
  paint(
    WHITE,
    'M-22 -146Q0 -154 24 -146Q30 -120 42 -94L26 -108L14 -88L0 -106L-14 -88L-26 -108L-40 -94Q-28 -122 -22 -146Z',
  );
export const sunPyramid =
  paint(ORANGE, 'M-102 0L-88 -34H88L102 0Z') +
  paint(YELLOW, 'M-80 -34L-66 -68H66L80 -34Z') +
  paint(ORANGE, 'M-58 -68L-46 -100H46L58 -68Z') +
  paint(YELLOW, 'M-38 -100L-28 -128H28L38 -100Z') +
  paint(RED, `${box(-18, -152, 36, 24)}`) +
  paint(BLACK, box(-6, -144, 12, 16)) +
  paint(SAND, 'M-22 0L-11 -128H11L22 0Z') +
  pen('M-20 -14H20M-19 -28H19M-18 -42H18M-17 -56H17M-16 -70H16M-15 -84H15M-13 -98H13M-12 -112H12');

export const capitol =
  paint(WHITE, `${box(-98, -64, 196, 64)}`) +
  windows([-88, -72, -56, 46, 62, 78], [-54, -28], 9, 15, BLUE) +
  columns([-28, -14, 0, 14, 28], -62, 7, 62) +
  paint(WHITE, gable(0, -62, 84, 24)) +
  paint(WHITE, `${box(-32, -124, 64, 42)}`) +
  columns([-26, -13, 0, 13, 26], -122, 6, 36) +
  paint(GOLD, 'M-34 -124Q-38 -174 0 -182Q38 -174 34 -124Z') +
  pen('M0 -180V-126M-13 -177Q-22 -152 -20 -126M13 -177Q22 -152 20 -126') +
  paint(WHITE, box(-7, -198, 14, 17)) +
  paint(GOLD, disc(0, -203, 6));

/** The letters on the hill; they make Los Angeles readable at a glance. */
export const hollywoodSign =
  paint(LIGHT_GREEN, 'M-116 0L-108 -96Q-60 -150 -10 -140Q50 -158 112 -84L116 0Z') +
  pen('M-84 -30q6 -8 12 0M-30 -24q6 -8 12 0M30 -34q6 -8 12 0M74 -22q6 -8 12 0') +
  repeat(
    [...'HOLLYWOOD'].map((letter, index) => [letter, index]),
    ([letter, index]) =>
      lettering(letter, -94 + index * 21.5, -92 - Math.sin(index * 0.8) * 5, 1.65, 6) +
      lettering(letter, -94 + index * 21.5, -92 - Math.sin(index * 0.8) * 5, 1.65, 3, WHITE),
  );
export const observatory =
  paint(WHITE, `${box(-98, -46, 196, 46)}${box(-40, -74, 80, 74)}`) +
  paint(TEAL, dome(0, -80, 36)) +
  paint(WHITE, box(-40, -82, 80, 10)) +
  paint(BLACK, 'M-4 -115L4 -115L8 -84H-4Z') +
  repeat(
    [-76, 76],
    (x) => paint(WHITE, box(x - 19, -66, 38, 66)) + paint(TEAL, dome(x, -66, 18)) + paint(BLACK, arch(x, -18, 10, 28)),
  ) +
  paint(BROWN, arch(0, 0, 24, 46)) +
  paint(BLACK, arch(-25, -14, 10, 34) + arch(25, -14, 10, 34)) +
  pen('M-96 -38H-58M58 -38H96');

export const logCabin =
  paint(DARK_GREY, box(28, -128, 20, 48)) +
  paint(BROWN, box(-58, -64, 116, 64)) +
  pen('M-58 -48H58M-58 -32H58M-58 -16H58') +
  paint(
    ORANGE,
    repeat([-56, -40, -24, -8], (y) => disc(-60, y, 7) + disc(60, y, 7)),
  ) +
  paint(BROWN, 'M-76 -60L0 -126L76 -60Z') +
  paint(
    WHITE,
    'M-84 -58L0 -138L84 -58Q74 -46 62 -60Q50 -52 42 -76Q24 -80 0 -112Q-24 -80 -42 -76Q-50 -52 -62 -60Q-74 -46 -84 -58Z',
  ) +
  paint(RED, box(-13, -42, 26, 42)) +
  paint(YELLOW, box(-46, -44, 22, 22) + box(24, -44, 22, 22)) +
  pen('M-35 -44V-22M35 -44V-22') +
  pen('M38 -134q-12 -12 0 -22t0 -22', 4);
/** Northern lights, hung over the mountains. */
export const northernLights = repeat(
  [
    [0, LIGHT_GREEN],
    [34, TEAL],
    [68, PURPLE],
  ],
  ([y, color]) =>
    `<path d="M-130 ${y}q34 -38 68 -6t66 -8t64 -6t62 -12v42q-30 26 -62 12t-64 8t-66 8t-68 4Z" fill="${color}" stroke="none" opacity="0.75"/>`,
);
export const walkOfFameStar = paint(DARK_GREY, box(-34, -68, 68, 68)) + paint(PINK, star(0, -32, 29));
