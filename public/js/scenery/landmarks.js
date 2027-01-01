/**
 * Simplified landmarks as SVG markup, drawn like a print with a single ink: outlines filled with
 * paper, solid ink, stippled shade and fine lines. The outline is inherited from the page's SVG.
 *
 * Each landmark stands on the origin (its bottom centre), grows upwards into negative y and is at
 * most 160 units wide, so that phones do not cut it off.
 */
const outline = (d) => `<path d="${d}"/>`;
const solid = (d) => `<path d="${d}" fill="var(--ink)"/>`;
const shade = (d) => `<path d="${d}" fill="url(#dots)" stroke="none"/>`;
const line = (d, width = 3) => `<path d="${d}" fill="none" stroke-width="${width}"/>`;
const fine = (d) => line(d, 1.6);

const box = (x, y, width, height) => `M${x} ${y}h${width}v${height}h${-width}Z`;
const disc = (x, y, radius) =>
  `M${x - radius} ${y}a${radius} ${radius} 0 1 0 ${radius * 2} 0a${radius} ${radius} 0 1 0 ${-radius * 2} 0Z`;
const dome = (x, y, radius) => `M${x - radius} ${y}a${radius} ${radius} 0 0 1 ${radius * 2} 0Z`;
const rightHalfOfDome = (x, y, radius) =>
  `M${x} ${y - radius}a${radius} ${radius} 0 0 1 ${radius} ${radius}h${-radius}Z`;
/** Door or window with a round top; `y` is its bottom. */
const arch = (x, y, width, height) =>
  `M${x - width / 2} ${y}v${width / 2 - height}a${width / 2} ${width / 2} 0 0 1 ${width} 0v${height - width / 2}Z`;
/** The same drawing at several places. */
const repeat = (positions, draw) => positions.map(draw).join('');

const palmTree = (x, height) => {
  const fronds = [
    'q-26 -36 -64 12q32 -20 64 -12Z',
    'q-18 -48 -58 -36q36 6 58 36Z',
    'q-6 -44 14 -62q14 30 -14 62Z',
    'q18 -48 58 -36q-36 6 -58 36Z',
    'q26 -36 64 12q-32 -20 -64 -12Z',
  ];
  return (
    outline(`M${x - 5} 0Q${x + 8} ${-height / 2} ${x + 3} ${-height}h7Q${x + 16} ${-height / 2} ${x + 7} 0Z`) +
    repeat([0.2, 0.35, 0.5, 0.65, 0.8], (part) => fine(`M${x + 1} ${-height * part}l12 -4`)) +
    repeat(fronds, (frond) => solid(`M${x + 6} ${-height}${frond}`))
  );
};

export const palms = palmTree(-38, 150) + palmTree(34, 190);

export const beachHut =
  outline(box(-37, -58, 74, 58)) +
  fine('M-26 -58V0M26 -58V0') +
  solid(arch(0, 0, 26, 42)) +
  repeat([-52, 44], (x) => outline(box(x, -70, 8, 70))) +
  outline('M-74 -62L0 -132L74 -62Z') +
  shade('M0 -132L74 -62H18Z') +
  fine('M-52 -64L-6 -118M-30 -64L-3 -110M-8 -64L0 -106M14 -64L4 -112M36 -64L6 -118');

export const skyTower =
  outline('M-10 0L-5 -300H5L10 0Z') +
  shade('M0 0V-300H5L10 0Z') +
  fine('M-9 -40H9M-8 -90H8M-8 -140H8M-7 -186H7') +
  outline('M-28 -240H28L16 -206H-16Z') +
  solid(box(-30, -250, 60, 11)) +
  fine('M-20 -229H20M-17 -218H17') +
  solid(box(-14, -276, 28, 9)) +
  line('M0 -300V-352');

export const sailingBoat =
  outline('M-4 -36V-166L-60 -36Z') +
  shade('M-4 -36V-120L-34 -36Z') +
  fine('M-4 -128H-21M-4 -96H-34M-4 -64H-48') +
  solid('M7 -36V-140L54 -36Z') +
  outline('M-68 -28H66L46 0H-48Z') +
  solid('M-68 -28H66L60 -19H-61Z');

export const operaHouse =
  outline('M-68 -24Q-66 -84 -22 -98Q-30 -56 -26 -24Z') +
  fine('M-54 -24Q-52 -70 -22 -98M-40 -24Q-40 -62 -22 -98') +
  outline('M-42 -24Q-28 -120 26 -138Q12 -70 16 -24Z') +
  shade('M-8 -24Q-6 -96 26 -138Q12 -70 16 -24Z') +
  fine('M-26 -24Q-18 -100 26 -138M-9 -24Q-6 -92 26 -138') +
  outline('M-10 -24Q8 -90 62 -106Q46 -60 52 -24Z') +
  solid('M24 -24Q26 -76 62 -106Q46 -60 52 -24Z') +
  outline(box(-78, -24, 156, 24)) +
  fine('M-78 -16H78M-78 -8H78');

export const archBridge =
  outline('M-78 -34Q0 -222 78 -34L78 -20Q0 -190 -78 -20Z') +
  fine('M-52 -72L-44 -72L-36 -98L-26 -90L-16 -113L-6 -101L0 -118L6 -101L16 -113L26 -90L36 -98L44 -72L52 -72') +
  repeat([-54, -36, -18, 0, 18, 36, 54], (x) => fine(`M${x} -44V${-100 + (x * x) / 52}`)) +
  solid(box(-80, -44, 160, 9)) +
  repeat(
    [-80, 60],
    (x) => outline(box(x, -88, 20, 88)) + shade(box(x + 10, -88, 10, 88)) + solid(box(x - 2, -92, 24, 6)),
  );

export const tokyoTower =
  outline('M-48 0Q-14 -90 -5 -260H5Q14 -90 48 0H28Q0 -80 -28 0Z') +
  shade('M0 -260H5Q14 -90 48 0H28Q14 -40 0 -46Z') +
  fine(
    'M-33 -40L-6 -72L20 -100M33 -40L6 -72L-20 -100M-14 -122L10 -150M14 -122L-10 -150M-9 -168L7 -198M9 -168L-7 -198',
  ) +
  fine('M-24 -70H24M-14 -122H14M-11 -165H11') +
  solid(box(-24, -108, 48, 14)) +
  solid(box(-13, -214, 26, 10)) +
  line('M0 -260V-322');

export const torii =
  repeat([-42, 42], (x) => outline(`M${x - 8} 0L${x - 5} -122H${x + 5}L${x + 8} 0Z`) + solid(box(x - 9, -14, 18, 14))) +
  repeat([-42, 42], (x) => shade(`M${x + 1} -14V-118H${x + 5}L${x + 7} -14Z`)) +
  outline(box(-58, -97, 116, 11)) +
  outline(box(-9, -124, 18, 27)) +
  solid('M-78 -148Q0 -130 78 -148L71 -122Q0 -113 -71 -122Z');

export const pearlTower =
  outline('M-48 0L-16 -96H-8L-36 0Z') +
  outline('M48 0L16 -96H8L36 0Z') +
  repeat([-13, 0, 13], (x) => outline(box(x - 4, -222, 8, 222))) +
  outline(disc(0, -100, 36)) +
  shade('M0 -136a36 36 0 0 1 0 72Q22 -100 0 -136Z') +
  solid(box(-35, -105, 70, 10)) +
  fine('M-30 -119H30M-30 -81H30') +
  solid(disc(0, -212, 23)) +
  outline(disc(0, -262, 9)) +
  line('M0 -271V-342');

export const bottleOpener =
  outline('M-34 0L-26 -300H26L34 0Z') +
  shade('M4 0V-300H26L34 0Z') +
  outline('M-17 -288H17L11 -250H-11Z') +
  solid('M-10 -281H10L7 -257H-7Z') +
  fine('M-27 -230H27M-28 -200H28M-29 -170H29M-30 -140H30M-31 -110H31M-32 -80H32M-33 -50H33M-33 -20H33') +
  line('M4 0V-250', 2);

const spireOfWatArun = (x, height, width) =>
  `M${x - width} 0L${x - width * 0.7} ${-height * 0.35}Q${x - width * 0.2} ${-height * 0.55} ${x} ${-height}Q${x + width * 0.2} ${-height * 0.55} ${x + width * 0.7} ${-height * 0.35}L${x + width} 0Z`;

export const watArun =
  repeat(
    [-56, 56],
    (x) => outline(spireOfWatArun(x, 120, 20)) + fine(`M${x - 16} -28H${x + 16}M${x - 11} -48H${x + 11}`),
  ) +
  outline(spireOfWatArun(0, 250, 50)) +
  shade('M6 0V-226Q14 -138 35 -88L50 0Z') +
  solid('M-44 -34H44L42 -46H-42Z') +
  solid('M-37 -76H37L34 -88H-34Z') +
  fine('M-22 -108H22M-16 -128H16M-11 -148H11M-8 -168H8') +
  solid(arch(0, 0, 18, 26)) +
  line('M0 -250V-270');

export const goldenStupa =
  outline('M-54 -22L-46 -52Q-42 -112 -12 -130L0 -240L12 -130Q42 -112 46 -52L54 -22Z') +
  shade('M10 -22Q26 -90 4 -200L12 -130Q42 -112 46 -52L54 -22Z') +
  solid('M-49 -40H49L46 -52H-46Z') +
  fine('M-45 -64H45M-43 -76H43M-10 -140H10M-9 -152H9M-7 -166H7M-6 -180H6') +
  outline(box(-68, -22, 136, 22)) +
  fine('M-68 -11H68') +
  line('M0 -240V-252');

export const steelBridge =
  outline('M-80 -50L-44 -152L0 -86L44 -152L80 -50H70L42 -132L0 -70L-42 -132L-70 -50Z') +
  repeat([-44, 44], (x) => line(`M${x} -50V-146`)) +
  fine('M-64 -50L-44 -96L-22 -50L0 -78L22 -50L44 -96L64 -50M-22 -50V-104M22 -50V-104M0 -50V-72') +
  solid(box(-80, -50, 160, 10)) +
  repeat([-52, 34], (x) => outline(box(x, -40, 18, 40)) + shade(box(x + 9, -40, 9, 40)));

export const victoriaMemorial =
  outline(box(-76, -58, 152, 58)) +
  fine('M-76 -50H76') +
  repeat([-62, 62], (x) => outline(box(x - 13, -78, 26, 78)) + solid(dome(x, -78, 13))) +
  outline(box(-30, -92, 60, 92)) +
  fine('M-30 -82H30M-30 -58H30') +
  outline(dome(0, -92, 30)) +
  shade(rightHalfOfDome(0, -92, 30)) +
  fine('M-14 -92Q-14 -112 0 -122Q14 -112 14 -92') +
  line('M0 -122V-144') +
  repeat([-40, 0, 40], (x) => solid(arch(x, 0, 16, 38))) +
  repeat([-62, 62], (x) => fine(arch(x, -14, 10, 34)));

export const burjKhalifa =
  outline('M-42 0V-90H-30V-160H-19V-230H-9V-290H-3L0 -372L3 -290V-255H11V-200H20V-130H31V-60H42V0Z') +
  shade('M4 0V-290V-255H11V-200H20V-130H31V-60H42V0Z') +
  fine('M-30 0V-90M-19 0V-160M-8 0V-230M20 0V-130M31 0V-60M10 0V-200') +
  solid(box(-42, -34, 84, 7)) +
  solid(box(-30, -112, 61, 6)) +
  solid(box(-19, -182, 39, 6));

export const burjAlArab =
  outline('M-30 0V-222Q60 -150 56 0Z') +
  shade('M22 0Q30 -110 -18 -212Q60 -140 56 0Z') +
  fine('M-30 -30H55M-30 -60H51M-30 -90H45M-30 -120H36M-30 -150H23M-30 -180H6') +
  solid('M-38 0V-206L-30 -222V0Z') +
  line('M-34 -214V-254') +
  solid(box(14, -164, 30, 6));

export const blueMosque =
  repeat(
    [-68, 68],
    (x) =>
      outline(box(x - 5, -170, 10, 170)) +
      solid(`M${x - 6} -170L${x} -208L${x + 6} -170Z`) +
      solid(box(x - 8, -124, 16, 6)) +
      fine(`M${x - 5} -60H${x + 5}M${x - 5} -90H${x + 5}`),
  ) +
  outline(box(-54, -62, 108, 62)) +
  repeat([-34, 34], (x) => outline(dome(x, -62, 20)) + fine(`M${x} -82V-62`)) +
  outline(box(-34, -76, 68, 14)) +
  outline(dome(0, -76, 34)) +
  shade(rightHalfOfDome(0, -76, 34)) +
  line('M0 -110V-126') +
  repeat([-24, -12, 0, 12, 24], (x) => fine(`M${x} -73V-65`)) +
  repeat([-34, 0, 34], (x) => solid(arch(x, 0, 18, 36))) +
  fine('M-54 -46H54');

export const galataTower =
  outline(box(-30, -150, 60, 150)) +
  shade(box(8, -150, 22, 150)) +
  fine('M-24 -110H-10M-6 -92H8M-26 -74H-14M-2 -56H10M-24 -38H-8M-4 -20H8') +
  outline(box(-36, -164, 72, 16)) +
  solid('M-38 -164L0 -246L38 -164Z') +
  repeat([-18, 0, 18], (x) => solid(arch(x, -122, 10, 20))) +
  solid(arch(0, 0, 16, 28)) +
  line('M0 -246V-260');

export const parthenon =
  outline(box(-78, -14, 156, 14)) +
  fine('M-78 -7H78') +
  solid(box(-66, -92, 132, 78)) +
  repeat([-66, -44, -22, 0, 22, 44, 66], (x) => outline(box(x - 7, -92, 14, 78)) + fine(`M${x} -88V-18`)) +
  outline(box(-76, -106, 152, 14)) +
  fine('M-60 -106V-92M-40 -106V-92M-20 -106V-92M0 -106V-92M20 -106V-92M40 -106V-92M60 -106V-92') +
  outline('M-80 -106L0 -144L80 -106Z') +
  shade('M-54 -110L0 -136L54 -110Z');

export const cypressesAndHouse =
  repeat([-54, 58], (x) => solid(`M${x} -152Q${x + 24} -50 ${x} 0Q${x - 24} -50 ${x} -152Z`)) +
  outline(box(-32, -66, 64, 66)) +
  shade(box(10, -66, 22, 66)) +
  outline(dome(0, -66, 24)) +
  shade(rightHalfOfDome(0, -66, 24)) +
  line('M0 -90V-106M-6 -100H6') +
  repeat([-18, 18], (x) => solid(box(x - 5, -48, 10, 16))) +
  solid(arch(0, 0, 14, 30));

export const brandenburgGate =
  solid(box(-70, -94, 140, 80)) +
  repeat([-68, -41, -14, 14, 41, 68], (x) => outline(box(x - 7, -94, 14, 94)) + fine(`M${x} -88V-6`)) +
  outline(box(-80, -112, 160, 18)) +
  fine('M-80 -103H80') +
  outline(box(-58, -130, 116, 18)) +
  shade(box(10, -130, 48, 18)) +
  solid('M-26 -130V-146H-12L-6 -160H6L12 -146H26V-130Z') +
  line('M0 -160V-178M-6 -172H6');

export const berlinTvTower =
  outline('M-11 0L-4 -240H4L11 0Z') +
  shade('M1 0V-240H4L11 0Z') +
  fine('M-9 -50H9M-8 -100H8M-6 -150H6') +
  outline(disc(0, -232, 27)) +
  shade('M0 -259a27 27 0 0 1 0 54Q18 -232 0 -259Z') +
  solid(box(-27, -237, 54, 9)) +
  fine('M-20 -249H20M-20 -215H20') +
  outline(box(-3.5, -300, 7, 41)) +
  solid(box(-3.5, -288, 7, 12)) +
  line('M0 -300V-352');

const wheelSpokes = Array.from({ length: 12 }, (_, index) => {
  const angle = (index / 12) * Math.PI * 2;
  return { x: Math.round(Math.cos(angle) * 70), y: Math.round(Math.sin(angle) * 70) - 94 };
});

export const londonEye =
  outline(disc(0, -94, 70)) +
  fine(disc(0, -94, 62)) +
  fine(disc(0, -94, 26)) +
  repeat(wheelSpokes, ({ x, y }) => fine(`M0 -94L${x} ${y}`)) +
  repeat(wheelSpokes, ({ x, y }) => solid(disc(x, y, 5))) +
  outline('M-3 -94L-38 0H-28L0 -80L28 0H38L3 -94Z') +
  solid(disc(0, -94, 7));

export const towerBridge =
  line('M-80 -92Q-62 -56 -44 -124M80 -92Q62 -56 44 -124') +
  fine('M-72 -78V-48M-62 -76V-48M-54 -92V-48M72 -78V-48M62 -76V-48M54 -92V-48') +
  outline(box(-34, -128, 68, 12)) +
  fine('M-22 -128L-11 -116L0 -128L11 -116L22 -128') +
  solid(box(-80, -48, 160, 9)) +
  repeat(
    [-36, 36],
    (x) =>
      outline(box(x - 15, -152, 30, 152)) +
      shade(box(x + 3, -152, 12, 152)) +
      solid(`M${x - 17} -152L${x} -198L${x + 17} -152Z`) +
      fine(`M${x - 15} -140H${x + 15}M${x - 15} -84H${x + 15}`) +
      solid(arch(x, -94, 10, 28)) +
      solid(arch(x, 0, 14, 30)),
  );

export const altinoArantes =
  outline('M-44 0V-130H-30V-190H-18V-232H18V-190H30V-130H44V0Z') +
  shade('M6 0V-232H18V-190H30V-130H44V0Z') +
  repeat([-34, -23, -12, 0, 12, 23, 34], (x) =>
    fine(`M${x} -8V${Math.abs(x) > 30 ? -120 : Math.abs(x) > 18 ? -180 : -222}`),
  ) +
  line('M0 -232V-294') +
  solid('M2 -292Q12 -298 20 -290T38 -290V-268Q28 -262 20 -268T2 -270Z') +
  solid(arch(0, 0, 18, 26));

export const cableBridge =
  repeat([20, 34, 48, 62], (x) => fine(`M${x * 0.2} -206L${x + 16} -46M${-x * 0.2} -206L${-x - 16} -46`)) +
  outline('M-38 0L8 -222H18L-28 0Z') +
  outline('M38 0L-8 -222H-18L28 0Z') +
  shade('M34 0L-9 -204L-8 -222L38 0Z') +
  solid(box(-80, -48, 160, 9));

export const empireStateBuilding =
  outline('M-48 0V-60H-38V-110H-28V-216H-18V-236H18V-216H28V-110H38V-60H48V0Z') +
  shade('M8 0V-236H18V-216H28V-110H38V-60H48V0Z') +
  repeat([-20, -10, 0, 10, 20], (x) => fine(`M${x} -8V${Math.abs(x) > 15 ? -206 : -226}`)) +
  fine('M-38 0V-60M38 0V-60M-29 0V-110M29 0V-110') +
  outline('M-12 -236V-254H-7V-272H7V-254H12V-236Z') +
  solid('M-5 -272L0 -300L5 -272Z') +
  line('M0 -300V-346') +
  solid(arch(0, 0, 16, 24));

export const statueOfLiberty =
  outline(box(-38, -14, 76, 14)) +
  outline('M-30 -14L-25 -62H25L30 -14Z') +
  shade('M6 -14V-62H25L30 -14Z') +
  solid(box(-28, -68, 56, 8)) +
  outline('M8 -168L30 -236H41L22 -146Z') +
  outline('M-24 -68L-18 -152Q-16 -180 0 -182Q16 -180 18 -152L25 -68Z') +
  shade('M8 -68Q14 -130 8 -178Q17 -172 18 -152L25 -68Z') +
  fine('M-14 -68Q-8 -120 12 -156M-2 -68Q2 -106 16 -132M-18 -110Q-8 -130 -8 -160') +
  solid('M-32 -152L-14 -158L-8 -126L-26 -120Z') +
  outline(disc(0, -194, 12)) +
  solid('M-14 -198L-24 -214L-10 -207L-9 -224L-1 -209L6 -225L9 -207L22 -215L14 -198Z') +
  solid('M26 -236H46L41 -248H31Z') +
  solid('M36 -282Q54 -262 36 -250Q18 -262 36 -282Z');

export const willisTower =
  outline('M-46 0V-150H-30V-220H-16V-280H18V-190H32V-110H46V0Z') +
  solid('M2 0V-280H18V-190H32V-110H46V0Z') +
  fine('M-30 0V-150M-16 0V-220M-7 0V-280M-38 0V-150M-23 0V-220') +
  solid(box(-46, -90, 48, 8)) +
  solid(box(-30, -176, 32, 8)) +
  line('M-8 -280V-346M10 -280V-346');

export const cloudGate =
  outline('M-74 0Q-94 -86 0 -90Q94 -86 74 0Q36 -34 0 -34Q-36 -34 -74 0Z') +
  shade('M20 -88Q92 -78 74 0Q56 -18 34 -28Q70 -56 20 -88Z') +
  fine('M-66 -26Q-66 -72 -10 -80M-52 -26Q-50 -56 -18 -66') +
  fine('M-26 -44V-56H-18V-66H-10V-50H-4V-74H4V-52H10V-62H18V-46') +
  solid('M-30 0Q-26 -22 0 -24Q26 -22 30 0Q0 -10 -30 0Z');

export const observatory =
  outline('M-82 0Q-50 -48 0 -48Q50 -48 82 0Z') +
  shade('M0 -48Q50 -48 82 0H20Z') +
  outline(box(-66, -82, 132, 38)) +
  repeat([-54, 54], (x) => solid(dome(x, -82, 14))) +
  outline(box(-27, -102, 54, 58)) +
  fine('M-27 -94H27M-66 -75H-27M27 -75H66') +
  outline(dome(0, -102, 28)) +
  shade(rightHalfOfDome(0, -102, 28)) +
  solid('M-4 -129H4V-102H-4Z') +
  repeat([-54, -40, 40, 54], (x) => solid(arch(x, -50, 8, 20))) +
  repeat([-14, 0, 14], (x) => solid(arch(x, -44, 9, 38)));

export const diamondHead =
  outline('M-84 0Q-62 -70 -40 -112L-14 -96L18 -108L40 -88Q58 -40 84 0Z') +
  shade('M18 -108L40 -88Q58 -40 84 0H30Q36 -50 18 -108Z') +
  solid('M-40 -112L-14 -96L18 -108L40 -88L22 -78L8 -84L-8 -72L-22 -86L-34 -80Z') +
  fine('M-56 -52Q-44 -34 -48 -6M-30 -66Q-18 -36 -24 -6M-4 -60Q8 -32 2 -6M22 -66Q32 -36 28 -6');

export const snowyMountains =
  solid('M-84 0L-38 -142L0 -40L32 -196L84 0Z') +
  outline('M-54 -92L-38 -142L-19 -91L-27 -99L-36 -84L-45 -99Z') +
  outline('M18 -128L32 -196L51 -124L42 -136L33 -116L25 -134Z') +
  `<path d="M-50 -14L-30 -60M-28 -8L-16 -38M26 -12L40 -84M50 -14L54 -62" fill="none" stroke="var(--paper)" stroke-width="2"/>`;

/** A tall temple with a thatched roof, as in Fijian villages. */
export const bure =
  outline(box(-40, -46, 80, 46)) +
  solid(arch(0, 0, 22, 36)) +
  outline('M-60 -42Q-26 -90 -10 -204H10Q26 -90 60 -42Z') +
  shade('M2 -204H10Q26 -90 60 -42H22Q14 -110 2 -204Z') +
  fine('M-42 -48L-14 -152M-22 -48L-6 -140M0 -48V-160M22 -48L8 -140M42 -48L14 -152') +
  line('M-22 -204H22', 5) +
  solid(box(-52, -10, 104, 10));

export const koalaTree =
  outline('M-10 0Q0 -80 -14 -160L-44 -206H-30L-4 -172L8 -214H20L8 -156Q14 -70 16 0Z') +
  shade('M4 0Q10 -80 0 -160L8 -156Q14 -70 16 0Z') +
  repeat(
    [
      [-46, -216, 24],
      [-14, -238, 26],
      [24, -224, 26],
      [48, -204, 18],
    ],
    ([x, y, radius]) => outline(disc(x, y, radius)),
  ) +
  fine('M-58 -222l10 8M-40 -208l10 8M-24 -246l10 8M-6 -230l10 8M14 -232l10 8M30 -218l10 8M44 -206l8 6') +
  outline('M10 -58Q46 -70 42 -100Q38 -124 10 -118Z') +
  shade('M30 -66Q46 -74 42 -100Q38 -118 26 -120Q38 -96 30 -66Z') +
  outline(disc(12, -134, 19)) +
  outline(disc(-9, -148, 9)) +
  outline(disc(32, -148, 9)) +
  solid('M8 -139H16V-129Q12 -124 8 -129Z') +
  solid(disc(4, -139, 2)) +
  solid(disc(20, -139, 2)) +
  line('M12 -104L-10 -98M14 -76L-8 -70');

export const seoulTower =
  outline('M-84 0Q-40 -62 0 -66Q40 -62 84 0Z') +
  shade('M0 -66Q40 -62 84 0H30Q24 -40 0 -66Z') +
  outline(box(-8, -196, 16, 132)) +
  shade(box(1, -196, 7, 132)) +
  outline('M-30 -204L-22 -178H22L30 -204Z') +
  solid(box(-32, -216, 64, 12)) +
  outline(box(-24, -232, 48, 16)) +
  fine('M-14 -232V-216M0 -232V-216M14 -232V-216') +
  outline('M-6 -232L-3 -290H3L6 -232Z') +
  line('M0 -290V-340') +
  fine('M-50 -20l6 -12l6 12M-24 -30l6 -12l6 12M44 -20l6 -12l6 12');

export const palaceGate =
  outline(box(-72, -56, 144, 56)) +
  fine('M-72 -42H72M-72 -28H72M-72 -14H72') +
  repeat([-42, 0, 42], (x) => solid(arch(x, 0, x === 0 ? 28 : 22, x === 0 ? 44 : 36))) +
  outline(box(-54, -88, 108, 32)) +
  fine('M-36 -88V-56M-18 -88V-56M0 -88V-56M18 -88V-56M36 -88V-56') +
  solid('M-80 -92Q-62 -96 -52 -112H52Q62 -96 80 -92L76 -84H-76Z') +
  outline(box(-40, -132, 80, 20)) +
  fine('M-20 -132V-112M0 -132V-112M20 -132V-112') +
  solid('M-68 -136Q-48 -142 -36 -164H36Q48 -142 68 -136L64 -128H-64Z');

export const monas =
  outline('M-9 -76L-5 -270H5L9 -76Z') +
  shade('M1 -76V-270H5L9 -76Z') +
  outline('M-64 -76Q-40 -54 -20 -54H20Q40 -54 64 -76Z') +
  shade('M6 -54H20Q40 -54 64 -76H30Z') +
  outline(box(-22, -54, 44, 40)) +
  fine('M-12 -54V-14M0 -54V-14M12 -54V-14') +
  outline(box(-54, -14, 108, 14)) +
  solid(box(-14, -280, 28, 10)) +
  solid('M0 -316Q18 -294 8 -280H-8Q-16 -292 0 -316Z');

/** A Minangkabau house with its curved roof. */
export const gadangHouse =
  repeat([-46, -16, 16, 46], (x) => line(`M${x} 0V-26`, 5)) +
  outline('M-58 -26L-64 -72H64L58 -26Z') +
  fine('M-61 -56H61M-59 -40H59') +
  repeat([-38, -13, 13, 38], (x) => solid(box(x - 7, -64, 14, 20))) +
  outline('M-80 -152Q-68 -92 0 -92Q68 -92 80 -152L66 -68H-66Z') +
  shade('M20 -93Q70 -98 80 -152L66 -68H30Z') +
  solid('M-52 -156Q-42 -110 0 -110Q42 -110 52 -156L44 -92Q0 -88 -44 -92Z');

/** The monument to the Bengali language movement in Dhaka. */
export const shaheedMinar =
  outline(box(-78, -10, 156, 10)) +
  outline(box(-68, -20, 136, 10)) +
  solid(disc(0, -104, 34)) +
  repeat([-54, 54], (x) => line(`M${x - 11} -20V-92H${x + 11}V-20M${x} -20V-92M${x - 11} -56H${x + 11}`, 4)) +
  repeat([-28, 28], (x) => line(`M${x - 12} -20V-122H${x + 12}V-20M${x} -20V-122M${x - 12} -70H${x + 12}`, 4)) +
  line('M-16 -20V-128L-20 -168H20L16 -128V-20M-6 -20V-128L-8 -168M6 -20V-128L8 -168M-16 -128H16M-16 -74H16', 4);

export const parliamentOfDhaka =
  outline(box(-80, -96, 36, 96)) +
  outline(box(44, -96, 36, 96)) +
  shade(box(62, -96, 18, 96)) +
  outline(box(-46, -124, 92, 124)) +
  shade(box(20, -124, 26, 124)) +
  outline(box(-26, -142, 52, 18)) +
  solid(disc(-62, -62, 11)) +
  solid(disc(62, -62, 11)) +
  solid('M0 -108L24 -66H-24Z') +
  solid(box(-30, -44, 60, 26)) +
  fine('M-80 -28H-46M46 -28H80M-46 -56H46M-46 -8H46');

/** Ascension Cathedral in Almaty, built of wood. */
export const ascensionCathedral =
  outline(box(-70, -72, 140, 72)) +
  shade(box(34, -72, 36, 72)) +
  fine('M-70 -60H70') +
  repeat([-50, -25, 25, 50], (x) => solid(arch(x, -14, 12, 34))) +
  solid(arch(0, 0, 20, 40)) +
  repeat(
    [-50, 50],
    (x) =>
      outline(box(x - 14, -108, 28, 36)) +
      solid(arch(x, -78, 10, 22)) +
      solid(`M${x - 17} -108Q${x - 16} -128 ${x} -142Q${x + 16} -128 ${x + 17} -108Z`) +
      line(`M${x} -142V-160M${x - 5} -154H${x + 5}`),
  ) +
  outline(box(-26, -130, 52, 58)) +
  repeat([-13, 0, 13], (x) => solid(arch(x, -84, 8, 32))) +
  outline('M-32 -130Q-30 -168 0 -188Q30 -168 32 -130Z') +
  shade('M0 -188Q30 -168 32 -130H12Q16 -160 0 -188Z') +
  fine('M-16 -130Q-16 -160 0 -188M0 -130V-188M16 -130Q16 -160 0 -188') +
  line('M0 -188V-214M-7 -206H7');

/** Conference centre in Nairobi: a round tower beside a cone. */
export const kicc =
  outline(box(-30, -238, 56, 238)) +
  shade(box(4, -238, 22, 238)) +
  fine(Array.from({ length: 14 }, (_, floor) => `M-30 ${-14 - floor * 16}H26`).join('')) +
  outline('M-42 -238L-36 -258H32L38 -238Z') +
  solid(box(-20, -270, 36, 12)) +
  line('M-2 -270V-296') +
  outline('M28 0L46 -72H62L80 0Z') +
  solid('M58 -72H62L80 0H64Z') +
  solid(box(-44, -10, 84, 10));

export const acaciaAndGiraffe =
  outline('M-40 0Q-36 -60 -44 -104L-66 -134H-56L-38 -112L-26 -138H-16L-32 -100Q-28 -50 -30 0Z') +
  solid('M-82 -132Q-76 -156 -44 -160Q-4 -160 4 -134Q-38 -142 -82 -132Z') +
  outline('M22 0V-58Q20 -80 36 -84L50 -160L40 -170L44 -178L58 -180L64 -160L62 -88Q72 -70 70 0H62L58 -46H34L30 0Z') +
  solid(disc(54, -146, 4)) +
  solid(disc(50, -122, 5)) +
  solid(disc(56, -102, 5)) +
  solid(disc(34, -70, 6)) +
  solid(disc(50, -74, 6)) +
  solid(disc(62, -62, 5)) +
  solid(disc(44, -56, 4)) +
  line('M52 -180V-190M58 -180V-189');

export const pyramids =
  outline('M-84 0L-46 -76L-8 0Z') +
  shade('M-46 -76L-8 0H-38Z') +
  outline('M-50 0L18 -138L84 0Z') +
  shade('M18 -138L84 0H34Z') +
  fine('M-38 -24H28M-26 -48H25M-14 -72H23M-3 -96H20M-74 -20H-42M-64 -40H-44') +
  solid('M6 -114L18 -138L29 -115L22 -119L17 -111L12 -118Z');

export const cairoTower =
  outline('M-13 0L-9 -236H9L13 0Z') +
  shade('M2 0V-236H9L13 0Z') +
  fine(
    Array.from(
      { length: 7 },
      (_, row) => `M-12 ${-20 - row * 30}L10 ${-50 - row * 30}M12 ${-20 - row * 30}L-10 ${-50 - row * 30}`,
    ).join(''),
  ) +
  outline('M-22 -258L-10 -232H10L22 -258Z') +
  solid(box(-24, -268, 48, 10)) +
  outline(box(-12, -284, 24, 16)) +
  line('M0 -284V-330') +
  outline(box(-30, -16, 60, 16));

/** St Sophia in Kyiv with its golden domes. */
export const goldenDomes =
  outline(box(-72, -70, 144, 70)) +
  shade(box(30, -70, 42, 70)) +
  repeat([-54, -28, 28, 54], (x) => solid(arch(x, -12, 12, 40))) +
  solid(arch(0, 0, 22, 44)) +
  repeat(
    [
      [-54, -70, 13],
      [54, -70, 13],
      [-28, -92, 15],
      [28, -92, 15],
      [0, -118, 20],
    ],
    ([x, y, radius]) =>
      outline(box(x - radius * 0.8, y - 4, radius * 1.6, -y - 66)) +
      solid(
        `M${x - radius} ${y}Q${x - radius * 1.3} ${y - radius * 1.3} ${x} ${y - radius * 2.1}Q${x + radius * 1.3} ${y - radius * 1.3} ${x + radius} ${y}Z`,
      ) +
      line(`M${x} ${y - radius * 2.1}v-16m-5 6h10`, 2.4),
  );

/** Victory column with a figure on top. */
const columnWithFigure = (height) =>
  outline(box(-34, -12, 68, 12)) +
  outline(box(-24, -40, 48, 28)) +
  shade(box(4, -40, 20, 28)) +
  outline(`M-8 -40L-6 ${-height}H6L8 -40Z`) +
  shade(`M1 -40V${-height}H6L8 -40Z`) +
  solid(box(-13, -height - 8, 26, 8));

export const independenceColumn =
  columnWithFigure(190) +
  outline('M-10 -198L-5 -226H5L10 -198Z') +
  outline(disc(0, -232, 6)) +
  line('M-4 -222Q-18 -230 -20 -250M4 -222Q18 -230 20 -250') +
  solid('M-22 -254Q0 -276 22 -254Q0 -266 -22 -254Z');

export const eiffelTower =
  outline('M-62 0Q-18 -90 -6 -270H6Q18 -90 62 0H36Q26 -34 0 -36Q-26 -34 -36 0Z') +
  shade('M0 -270H6Q18 -90 62 0H36Q30 -20 16 -30Q8 -130 0 -270Z') +
  fine(
    'M-50 -20L-26 -60L20 -64M50 -20L26 -60L-20 -64M-20 -86L14 -118M20 -86L-14 -118M-14 -126L9 -156M14 -126L-9 -156M-9 -166L7 -196M9 -166L-7 -196',
  ) +
  solid(box(-36, -76, 72, 9)) +
  solid(box(-22, -128, 44, 8)) +
  solid(box(-10, -270, 20, 8)) +
  line('M0 -270V-312');

export const arcDeTriomphe =
  outline(box(-64, -122, 128, 122)) +
  shade(box(36, -122, 28, 122)) +
  solid(arch(0, 0, 42, 82)) +
  outline(box(-70, -132, 140, 12)) +
  outline(box(-62, -152, 124, 20)) +
  fine('M-46 -152V-132M-28 -152V-132M-10 -152V-132M10 -152V-132M28 -152V-132M46 -152V-132M-64 -94H-26M26 -94H64') +
  repeat([-43, 43], (x) => outline(box(x - 10, -76, 20, 46)) + fine(`M${x - 5} -36L${x} -68L${x + 5} -36`));

export const puertaDeAlcala =
  outline(box(-78, -84, 156, 84)) +
  shade(box(50, -84, 28, 84)) +
  repeat([-26, 0, 26], (x) => solid(arch(x, 0, 18, 56))) +
  repeat([-62, 62], (x) => solid(box(x - 7, -46, 14, 46))) +
  repeat([-46, -13, 13, 46], (x) => outline(box(x - 3, -84, 6, 84))) +
  outline(box(-80, -94, 160, 10)) +
  outline(box(-30, -116, 60, 22)) +
  outline('M-34 -116L0 -136L34 -116Z') +
  fine('M-18 -105H18') +
  repeat([-66, -46, 46, 66], (x) => solid(`M${x - 5} -94L${x} -112L${x + 5} -94Z`));

/** Two office towers in Madrid that lean towards each other. */
export const leaningTowers =
  outline('M-76 0L-42 -164H-12L-38 0Z') +
  outline('M76 0L42 -164H12L38 0Z') +
  solid('M52 0L22 -164H12L38 0Z') +
  shade('M-52 0L-22 -164H-12L-38 0Z') +
  fine('M-69 -34H-44M-62 -68H-38M-55 -102H-32M-48 -136H-27M69 -34H47M62 -68H40M55 -102H34M48 -136H28') +
  solid(box(-42, -174, 30, 10)) +
  solid(box(12, -174, 30, 10));

export const colosseum =
  outline('M-80 0V-86Q-60 -94 -36 -96V-126Q10 -136 80 -118V0Z') +
  shade('M44 0V-126Q64 -124 80 -118V0Z') +
  fine('M-80 -42H80M-80 -82H80M-36 -96H80') +
  repeat([-66, -44, -22, 0, 22, 44, 66], (x) => solid(arch(x, -4, 13, 32)) + solid(arch(x, -48, 13, 28))) +
  repeat([-22, 0, 22, 44, 66], (x) => solid(box(x - 4, -114, 8, 10)));

export const stPeters =
  outline(box(-78, -62, 156, 62)) +
  fine('M-78 -52H78') +
  repeat([-64, -44, -24, 24, 44, 64], (x) => outline(box(x - 4, -52, 8, 52))) +
  solid(arch(0, 0, 20, 40)) +
  outline('M-30 -62L0 -82L30 -62Z') +
  outline(box(-32, -106, 64, 26)) +
  repeat([-22, -11, 0, 11, 22], (x) => solid(box(x - 2.5, -102, 5, 18))) +
  outline('M-34 -106Q-30 -152 0 -164Q30 -152 34 -106Z') +
  shade('M0 -164Q30 -152 34 -106H14Q18 -144 0 -164Z') +
  fine('M-18 -106Q-16 -146 0 -164M0 -106V-164M18 -106Q16 -146 0 -164') +
  outline(box(-7, -180, 14, 16)) +
  line('M0 -180V-206M-7 -198H7');

const canalHouse = (x, width, height, dark) => {
  const middle = x + width / 2;
  const front = `M${x} 0V${-height}h${width * 0.2}v-14h${width * 0.15}v-14h${width * 0.3}v14h${width * 0.15}v14h${width * 0.2}V0Z`;
  const pane = dark ? outline : solid;
  return (
    (dark ? solid : outline)(front) +
    repeat([0.3, 0.55, 0.8], (part) =>
      repeat([x + width * 0.27, x + width * 0.73], (paneX) => pane(box(paneX - 5, -height * part - 14, 10, 18))),
    ) +
    pane(box(middle - 6, -26, 12, 26)) +
    line(`M${middle} ${-height - 20}v8`)
  );
};

export const canalHouses =
  canalHouse(-78, 38, 112, false) +
  canalHouse(-40, 40, 134, true) +
  canalHouse(0, 38, 120, false) +
  canalHouse(38, 40, 102, true);

export const windmill =
  outline('M-36 0L-22 -112H22L36 0Z') +
  shade('M6 0L4 -112H22L36 0Z') +
  outline(box(-46, -50, 92, 8)) +
  fine('M-42 -42L-32 -22M42 -42L32 -22') +
  solid(arch(0, 0, 18, 32)) +
  solid('M-24 -112Q-22 -140 0 -144Q22 -140 24 -112Z') +
  repeat(
    [20, 110, 200, 290],
    (angle) =>
      `<g transform="translate(0 -126) rotate(${angle})">${outline(box(0, -84, 16, 66))}${fine('M0 -68H16M0 -52H16M0 -36H16M8 -84V-18')}${line('M0 0V-88')}</g>`,
  ) +
  outline(disc(0, -126, 6));

export const palaceOfCulture =
  outline(box(-76, -52, 152, 52)) +
  outline(box(-46, -92, 92, 92)) +
  outline(box(-26, -206, 52, 206)) +
  shade(box(6, -206, 20, 206)) +
  repeat([-16, -5, 6, 17], (x) => fine(`M${x} -8V-196`)) +
  repeat([-64, -54, 54, 64], (x) => solid(box(x - 3, -40, 6, 28))) +
  repeat([-36, 36], (x) => solid(box(x - 3, -80, 6, 60))) +
  outline(box(-18, -232, 36, 26)) +
  solid(disc(0, -219, 8)) +
  solid('M-14 -232L0 -272L14 -232Z') +
  line('M0 -272V-322');

export const sigismundColumn =
  columnWithFigure(170) +
  solid('M-10 -178Q-12 -210 0 -214Q12 -210 10 -178Z') +
  outline(disc(0, -220, 6)) +
  line('M-14 -178V-244M-20 -234H-8') +
  line('M8 -204L22 -192');

/** The three arches at the harbour of Ponta Delgada. */
export const cityGates =
  outline('M-74 0V-92Q-50 -116 -26 -96Q0 -136 26 -96Q50 -116 74 -92V0Z') +
  repeat([-48, 0, 48], (x) => solid(arch(x, -4, x === 0 ? 34 : 28, x === 0 ? 74 : 62))) +
  repeat([-72, -26, 26, 72], (x) => solid(box(x - 3, -88, 6, 88))) +
  solid(disc(0, -98, 8)) +
  fine('M-68 -92Q-50 -108 -30 -92M30 -92Q50 -108 68 -92') +
  line('M0 -116V-136M-6 -129H6');

export const lighthouse =
  outline('M-70 0Q-50 -30 0 -32Q50 -30 70 0Z') +
  shade('M0 -32Q50 -30 70 0H20Z') +
  outline('M-20 -28L-13 -168H13L20 -28Z') +
  solid('M-18 -62L-16.6 -92H16.6L18 -62Z') +
  solid('M-15 -122L-13.8 -148H13.8L15 -122Z') +
  solid(box(-20, -176, 40, 8)) +
  outline(box(-11, -198, 22, 22)) +
  fine('M-4 -198V-176M4 -198V-176') +
  solid('M-15 -198Q0 -222 15 -198Z') +
  line('M-24 -190L-62 -200M-24 -184L-62 -176M24 -190L62 -200M24 -184L62 -176');

/** The rock above the beaches of Fernando de Noronha. */
export const morroDoPico =
  outline('M-82 0Q-60 -34 -34 -46L-20 -122Q-12 -196 8 -210Q26 -200 28 -140L42 -62Q66 -30 82 0Z') +
  shade('M8 -210Q26 -200 28 -140L42 -62Q66 -30 82 0H24Q22 -110 8 -210Z') +
  fine('M-14 -120L-22 -60M-2 -170L-8 -96M4 -80L0 -30M-26 -36L-40 -10M-6 -22L-12 -4') +
  repeat([-60, -44, 52, 66], (x) => solid(`M${x - 9} 0Q${x} -26 ${x + 9} 0Z`));

export const obelisk =
  outline(box(-40, -12, 80, 12)) +
  outline(box(-26, -24, 52, 12)) +
  outline('M-18 -24L-12 -248H12L18 -24Z') +
  shade('M2 -24V-248H12L18 -24Z') +
  outline('M-12 -248L0 -276L12 -248Z') +
  solid('M0 -276L12 -248H2Z') +
  solid(box(-5, -50, 10, 26)) +
  solid(box(-2, -244, 4, 8)) +
  fine('M-17 -70H17M-15 -130H15M-14 -190H14');

/** Puente de la Mujer in Buenos Aires. */
export const womansBridge =
  fine('M52 -180L-72 -38M46 -160L-56 -38M40 -140L-40 -38M34 -120L-24 -38M28 -100L-8 -38M22 -82L6 -38') +
  outline('M12 -34L58 -200L34 -34Z') +
  shade('M24 -34L58 -200L34 -34Z') +
  outline('M-80 -30Q0 -48 80 -30V-20Q0 -38 -80 -20Z') +
  solid(box(8, -34, 30, 34)) +
  repeat([-62, 62], (x) => solid(box(x - 5, -24, 10, 24)));

/** Sentry box on the old walls of San Juan. */
export const sentryBox =
  outline('M-80 0L-70 -56H80V0Z') +
  shade('M20 0V-56H80V0Z') +
  fine('M-74 -36H80M-77 -18H80M-40 -56V-36M0 -56V-36M40 -56V-36M-56 -36V-18M-20 -36V-18M20 -36V-18M60 -36V-18') +
  outline('M-34 -56L-26 -78H26L34 -56Z') +
  outline(box(-26, -134, 52, 56)) +
  shade(box(8, -134, 18, 56)) +
  solid(arch(-6, -78, 16, 40)) +
  solid(box(14, -114, 6, 18)) +
  outline(box(-32, -142, 64, 8)) +
  outline(dome(0, -142, 27)) +
  shade(rightHalfOfDome(0, -142, 27)) +
  outline(box(-4, -180, 8, 12)) +
  solid(disc(0, -184, 6));

export const angelOfIndependence =
  columnWithFigure(200) +
  outline('M-8 -208L-4 -234H6L10 -208Z') +
  outline(disc(1, -240, 6)) +
  solid('M-3 -230Q-30 -260 -34 -232Q-22 -214 -4 -218Z') +
  solid('M5 -230Q32 -260 36 -232Q24 -214 6 -218Z') +
  line('M4 -230L14 -258') +
  outline(disc(15, -262, 5));

export const sunPyramid =
  outline('M-84 0L-72 -28H72L84 0Z') +
  outline('M-68 -28L-54 -60H54L68 -28Z') +
  outline('M-50 -60L-37 -90H37L50 -60Z') +
  outline('M-33 -90L-23 -114H23L33 -90Z') +
  shade('M24 0L18 -28H72L84 0ZM18 -28L14 -60H54L68 -28ZM14 -60L11 -90H37L50 -60ZM11 -90L9 -114H23L33 -90Z') +
  outline('M-14 0L-7 -114H7L14 0Z') +
  fine('M-13 -10H13M-13 -20H13M-12 -32H12M-11 -44H11M-11 -54H11M-10 -66H10M-10 -78H10M-9 -88H9M-8 -100H8') +
  solid(box(-12, -128, 24, 14));

/** Colorado State Capitol in Denver. */
export const capitol =
  outline(box(-78, -58, 156, 58)) +
  shade(box(40, -58, 38, 58)) +
  repeat([-66, -52, -38, 38, 52, 66], (x) => solid(box(x - 3, -44, 6, 30))) +
  outline(box(-28, -66, 56, 66)) +
  repeat([-20, -7, 7, 20], (x) => outline(box(x - 3, -56, 6, 56))) +
  outline('M-32 -66L0 -86L32 -66Z') +
  outline(box(-22, -120, 44, 36)) +
  repeat([-14, -5, 5, 14], (x) => solid(box(x - 2, -114, 4, 24))) +
  solid('M-25 -120Q-24 -158 0 -170Q24 -158 25 -120Z') +
  outline(box(-6, -186, 12, 16)) +
  line('M0 -186V-204');

export const logCabin =
  outline(box(-58, -64, 116, 64)) +
  fine('M-58 -52H58M-58 -40H58M-58 -28H58M-58 -16H58') +
  outline(box(26, -140, 18, 50)) +
  outline('M-76 -60L0 -130L76 -60Z') +
  solid('M-76 -60L0 -130L76 -60H54L0 -106L-54 -60Z') +
  solid(box(-12, -40, 24, 40)) +
  repeat([-38, 38], (x) => solid(box(x - 9, -46, 18, 18))) +
  outline('M20 -140Q34 -156 50 -140Z') +
  line('M36 -156Q26 -172 38 -184T36 -212', 2);

/** An open Samoan house with a domed roof. */
export const fale =
  outline(box(-72, -12, 144, 12)) +
  repeat([-56, -34, -11, 11, 34, 56], (x) => outline(box(x - 3, -58, 6, 46))) +
  outline('M-78 -54Q-62 -126 0 -132Q62 -126 78 -54Z') +
  shade('M0 -132Q62 -126 78 -54H34Q36 -100 0 -132Z') +
  fine(
    'M-60 -56Q-46 -108 -10 -128M-36 -56Q-28 -104 -4 -130M-12 -56V-130M12 -56V-130M36 -56Q28 -104 4 -130M60 -56Q46 -108 10 -128',
  );

/** The clock tower. Unlike the landmarks it uses the coordinates of the page: the clock sits at 400, 200. */
const ROOFS = {
  spire:
    outline('M312 124L400 0L488 124Z') +
    shade('M400 0L488 124H424Z') +
    fine('M340 104H460M356 82H444M372 60H428M386 38H414') +
    line('M400 0V-20'),
  snowySpire:
    solid('M312 124L400 0L488 124Z') +
    outline('M400 0L446 65Q436 80 428 66Q420 92 410 72Q400 100 390 74Q380 88 372 66Q362 80 354 65Z') +
    line('M400 0V-20'),
  pagoda:
    solid('M393 38L400 -12L407 38Z') +
    outline('M318 82Q352 66 362 36H438Q448 66 482 82Z') +
    shade('M400 36H438Q448 66 482 82H412Z') +
    fine('M376 38Q370 66 350 80M392 38V80M408 38V80M424 38Q430 66 450 80') +
    outline(box(346, 82, 108, 14)) +
    solid('M294 134Q336 116 348 94H452Q464 116 506 134Z'),
  dome:
    outline('M326 122Q318 50 400 14Q482 50 474 122Z') +
    shade('M400 14Q482 50 474 122H420Q440 60 400 14Z') +
    fine('M400 14V122M400 14Q352 60 358 122M400 14Q448 60 442 122') +
    solid(box(322, 112, 156, 12)) +
    solid(disc(400, 10, 6)) +
    line('M400 10V-16'),
  steps:
    outline('M336 122V88H358V56H380V24H396L400 -20L404 24H420V56H442V88H464V122Z') +
    shade('M404 122V24H420V56H442V88H464V122Z') +
    fine('M358 88H442M380 56H420M352 122V96M372 122V64M388 122V32M412 122V32M428 122V64M448 122V96') +
    solid(box(326, 114, 148, 10)),
  thatch:
    outline('M296 138L400 6L504 138Z') +
    shade('M400 6L504 138H428Z') +
    fine('M326 130L390 30M352 134L396 44M378 134L399 60M404 134L402 60M430 134L406 44M456 130L410 30') +
    line('M392 -6L404 14M408 -6L396 14'),
  pediment:
    outline('M310 104L400 44L490 104Z') +
    shade('M340 98L400 57L460 98Z') +
    solid(disc(400, 82, 9)) +
    outline(box(314, 104, 172, 20)) +
    fine('M334 104V124M356 104V124M378 104V124M400 104V124M422 104V124M444 104V124M466 104V124'),
  belfry:
    outline('M324 122L342 88H458L476 122Z') +
    fine('M333 105H467') +
    solid(box(348, 62, 104, 26)) +
    repeat([356, 373, 391, 409, 427, 444], (x) => outline(box(x - 4, 62, 8, 26))) +
    outline('M340 62L400 -32L460 62Z') +
    shade('M400 -32L460 62H416Z') +
    fine('M358 46H442M370 26H430M383 6H417') +
    line('M400 -32V-48'),
};

const WALLS = {
  plain: '',
  bricks: fine(
    'M340 150h16M342 280h18M368 290h14M340 306h12M342 366h18M420 372h-14M340 384h14M362 450h18M342 462h14M410 466h12M342 482h20',
  ),
  courses: fine('M330 278H470M330 290H470M330 366H470M330 378H470M330 454H470M330 466H470'),
  columns: fine('M344 272V600M358 272V600M344 128V140M442 128V140'),
};

/** @param {keyof typeof ROOFS} roof @param {keyof typeof WALLS} wall */
export const clockTower = (roof, wall = 'plain') =>
  outline(box(330, 120, 140, 480)) + shade(box(434, 120, 36, 480)) + WALLS[wall] + ROOFS[roof];

const tree = ([x, y]) =>
  solid(`M${x} ${y - 90}l15 34h-8l17 34h-9l21 42h-72l21 -42h-9l17 -34h-8Z`) +
  `<path d="M${x - 5} ${y - 66}l12 8M${x - 10} ${y - 30}l22 13M${x - 16} ${y}l30 10" stroke="var(--paper)" stroke-width="2"/>`;

const house = ({ x, y, width, solidRoof }) => {
  const middle = x + width / 2;
  const roof = `M${x - 12} ${y + 4}L${middle} ${y - 58}L${x + width + 12} ${y + 4}Z`;
  return (
    outline(box(x + width - 40, y - 58, 16, 40)) +
    outline(box(x, y, width, 150)) +
    shade(box(x + width * 0.72, y, width * 0.28, 150)) +
    (solidRoof
      ? solid(roof) + outline(`M${middle} ${y - 58}l30 31q-8 10 -14 0q-7 14 -16 1q-9 13 -16 -1q-6 10 -14 0Z`)
      : outline(roof) + fine(`M${x + 12} ${y - 6}H${x + width - 12}M${x + 26} ${y - 20}H${x + width - 26}`)) +
    repeat([x + 28, x + width - 32], (windowX) => solid(box(windowX - 11, y + 24, 22, 28)))
  );
};

const TREES = [
  [40, 430],
  [110, 450],
  [285, 440],
  [520, 440],
  [700, 430],
  [765, 450],
];
const HOUSES = [
  { x: 60, y: 430, width: 110, solidRoof: true },
  { x: 190, y: 455, width: 110, solidRoof: false },
  { x: 500, y: 450, width: 110, solidRoof: false },
  { x: 640, y: 425, width: 120, solidRoof: true },
];

/** Trees and houses for the pretend countdown, in the coordinates of the page. */
export const village = repeat(TREES, tree) + repeat(HOUSES, house);
export const villageTower = clockTower('snowySpire', 'bricks');

/** Distant building for the skyline, standing at y = 600. */
export const officeBlock = (x, top) =>
  `<g stroke-width="1.6">${outline(box(x, top, 58, 600 - top))}</g>` +
  solid(`${box(x + 12, top + 16, 5, 8)}${box(x + 36, top + 16, 5, 8)}${box(x + 24, top + 40, 5, 8)}`);
