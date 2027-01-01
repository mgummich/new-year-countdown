/** Things that appear in several places: trees, houses, flags and the clock tower. */
import { arch, box, disc, dome, repeat } from '../shapes.js';
import {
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
  PALE_BLUE,
  PEACH,
  PINK,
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

const sashWindow = (x, y, width, height) =>
  paint(YELLOW, box(x, y, width, height)) +
  pen(`M${x + width / 2} ${y}v${height}M${x} ${y + height * 0.35}h${width}`, 1.8);
/** Windows in rows and columns; x and y are their top left corners. */
export const windows = (columns, rows, width, height, color = YELLOW) =>
  paint(
    color,
    repeat(rows, (y) => repeat(columns, (x) => box(x, y, width, height))),
  );
export const star = (x, y, radius) => {
  const corners = Array.from({ length: 10 }, (_, index) => {
    const angle = (index * Math.PI) / 5 - Math.PI / 2;
    const distance = index % 2 === 0 ? radius : radius * 0.42;
    return `${(x + Math.cos(angle) * distance).toFixed(1)} ${(y + Math.sin(angle) * distance).toFixed(1)}`;
  });
  return `M${corners.join('L')}Z`;
};
/** A row of roof tiles from left to right. */
export const scallops = (left, right, y, size = 14) =>
  `M${left} ${y}${`q${size / 2} ${size * 0.7} ${size} 0`.repeat(Math.round((right - left) / size))}`;

/** A leaf-shaped tree with a herringbone of veins. */
export const leafTree = (height, color = GREEN) => {
  const width = height * 0.24;
  const veins = repeat([0.34, 0.48, 0.62, 0.76], (part) => {
    const reach = width * (1.15 - Math.abs(0.34 - part) * 0.9);
    return `M${-reach * 0.75} ${-height * part - 9}L0 ${-height * part + 6}L${reach * 0.75} ${-height * part - 9}`;
  });
  return (
    paint(
      color,
      `M0 ${-height}C${width * 0.9} ${-height} ${width * 1.5} ${-height * 0.3} ${width} ${-height * 0.2}Q0 ${-height * 0.1} ${-width} ${-height * 0.2}C${-width * 1.5} ${-height * 0.3} ${-width * 0.9} ${-height} 0 ${-height}Z`,
    ) + pen(`M0 ${-height * 0.92}V0${veins}`)
  );
};
export const roundTree = (height, color) =>
  paint(BROWN, `M-5 0L-4 ${-height * 0.5}H4L5 0Z`) +
  paint(
    color,
    `M-8 ${-height * 0.4}q-28 4 -28 -18q-14 -18 6 -28q2 -24 26 -20q20 -14 30 8q22 4 14 26q8 24 -18 24q-14 18 -30 8Z`,
  ) +
  pen(`M-18 ${-height * 0.4 - 20}q-6 -12 6 -16M4 ${-height * 0.4 - 34}q12 -6 16 6M8 ${-height * 0.4 - 8}q10 2 12 -8`);
export const palm = (height, lean = 10) => {
  const fronds = [
    'q-30 -34 -62 10q28 -14 62 -10Z',
    'q-22 -44 -58 -30q34 8 58 30Z',
    'q-4 -44 18 -56q10 30 -18 56Z',
    'q24 -40 60 -22q-36 2 -60 22Z',
    'q32 -20 56 20q-28 -18 -56 -20Z',
  ];
  return (
    paint(BROWN, `M-6 0Q${lean * 0.2} ${-height / 2} ${lean - 4} ${-height}h8Q${lean + 4} ${-height / 2} 7 0Z`) +
    pen(repeat([0.15, 0.3, 0.45, 0.6, 0.75], (part) => `M${lean * part - 4} ${-height * part}q5 4 10 0`)) +
    repeat(fronds, (frond, index) => paint(index % 2 ? LIGHT_GREEN : GREEN, `M${lean} ${-height}${frond}`)) +
    paint(BROWN, disc(lean - 4, -height + 5, 5) + disc(lean + 6, -height + 6, 5))
  );
};

/** Seen from the corner, like a toy house. */
export const house = ({ side, front, roof, height = 130, door = RED }) =>
  paint(side, `M-62 -12L0 0V${14 - height}L-62 ${4 - height}Z`) +
  paint(front, `M0 0L72 -4V${-height}L36 ${-height - 66}L0 ${14 - height}Z`) +
  paint(roof, `M-74 ${6 - height}L-36 ${-height - 70}L36 ${-height - 66}L-4 ${20 - height}Z`) +
  pen(
    `M-54 ${10 - height}L-18 ${-height - 68}M-38 ${13 - height}L0 ${-height - 67}M-20 ${16 - height}L18 ${-height - 66}M36 ${-height - 66}L80 ${6 - height}`,
  ) +
  paint(DARK_RED, `${box(-22, -height - 84, 14, 30)}${box(-26, -height - 90, 22, 9)}`) +
  paint(YELLOW, disc(36, -height - 18, 9)) +
  pen(`M27 ${-height - 18}h18M36 ${-height - 27}v18`, 1.8) +
  repeat([-height + 30, -height + 74], (y) => sashWindow(10, y, 18, 28) + sashWindow(44, y - 2, 18, 28)) +
  paint(
    YELLOW,
    repeat([-height + 28, -height + 72], (y) => `M-52 ${y}l16 3v26l-16 -3ZM-26 ${y + 5}l16 3v26l-16 -3Z`),
  ) +
  (height > 110 ? paint(door, arch(36, -2, 22, 24)) : '');

const skyscraper = ({ color, height }) =>
  paint(color, box(-32, -height, 64, height)) +
  windows(
    [-22, -5, 12],
    [20, 46, 72, 98, 124].map((y) => y - height),
    11,
    15,
  ) +
  paint(DARK_GREY, box(-14, -height - 12, 28, 12));

const FLAGS = {
  kiribati: () =>
    paint(RED, box(0, -124, 66, 42)) +
    tint(DARK_BLUE, box(1, -95, 64, 12)) +
    paint(GOLD, dome(33, -95, 10)) +
    pen('M33 -109V-113M21 -104L17 -108M45 -104L49 -108', 2, GOLD) +
    pen('M22 -117q6 -5 11 1q5 -6 11 -1', 3, GOLD) +
    pen('M2 -89q5 -4 10 0t10 0t10 0t10 0t10 0t10 0', 2, WHITE),
  fiji: () =>
    paint('#8fd0ea', box(0, -124, 66, 42)) +
    tint(DARK_BLUE, box(1, -123, 30, 20)) +
    pen('M2 -122L30 -104M30 -122L2 -104', 2.4, WHITE) +
    pen('M16 -123V-103M1 -113H31', 4, RED) +
    paint(WHITE, 'M40 -114H58V-98Q56 -90 49 -87Q42 -90 40 -98Z') +
    tint(RED, box(41, -113, 16, 6)) +
    pen('M49 -107V-89M41 -99H57', 2, RED),
  bangladesh: () => paint('#2f8062', box(0, -124, 66, 42)) + tint(RED, disc(30, -103, 13)),
  kazakhstan: () =>
    paint('#5cc4cf', box(0, -124, 66, 42)) +
    tint(GOLD, disc(36, -107, 8)) +
    pen('M20 -96q8 7 16 1q8 6 16 -1M5 -122V-84M9 -122V-84', 2.4, GOLD),
  samoa: () =>
    paint(DARK_BLUE, box(0, -124, 66, 42)) +
    paint(RED, 'M66 -124L8 -103L66 -82Z') +
    tint(WHITE, 'M64 -119L19 -103L64 -87Z') +
    paint(BROWN, 'M36 -106q12 -10 24 -6q-4 8 -10 8l4 8l-10 -4Z'),
  puertoRico: () =>
    paint(WHITE, box(0, -124, 66, 42)) +
    tint(RED, box(1, -123, 64, 8) + box(1, -107, 64, 8) + box(1, -91, 64, 8)) +
    paint(BLUE, 'M0 -124L34 -103L0 -82Z') +
    tint(WHITE, star(12, -103, 9)),
  chicago: () =>
    paint(WHITE, box(0, -124, 66, 42)) +
    tint(BLUE, box(1, -118, 64, 7) + box(1, -95, 64, 7)) +
    tint(
      RED,
      repeat([9, 25, 41, 57], (x) => star(x, -103, 7)),
    ),
  brazil: () =>
    paint('#4b9a5d', box(0, -124, 66, 42)) +
    tint(YELLOW, 'M4 -103L33 -120L62 -103L33 -86Z') +
    tint(DARK_BLUE, disc(33, -103, 9)) +
    pen('M25 -105q8 -2 16 4', 1.8, WHITE),
  newZealand: () =>
    paint(DARK_BLUE, box(0, -124, 66, 42)) +
    pen('M2 -122L30 -104M30 -122L2 -104', 2.4, WHITE) +
    pen('M16 -123V-103M1 -113H31', 4, RED) +
    tint(RED, star(50, -116, 5) + star(42, -103, 5) + star(58, -105, 5) + star(50, -89, 5)),
};
/** @param {keyof typeof FLAGS} country */
export const flag = (country) => pen('M0 0V-130', 4) + paint(GOLD, disc(0, -132, 4)) + FLAGS[country]();

export const houseVariants = [
  { side: GREY, front: PEACH, roof: BROWN },
  { side: BLUE, front: GREY, roof: RED, door: DARK_RED },
  { side: SAND, front: YELLOW, roof: TEAL, door: BROWN },
  { side: PEACH, front: PINK, roof: DARK_BLUE, door: GREEN },
];
/** Fills wide screens on both sides of the scene, in the coordinates of the page. */
const SIDE_POSITIONS = [
  -1180, -1030, -880, -730, -580, -430, -280, -130, 30, 790, 940, 1090, 1240, 1390, 1540, 1690, 1840, 1990,
];
const TREE_COLORS = [GREEN, RED, YELLOW, GREEN, LIGHT_GREEN];
export const surroundings = {
  village: repeat(SIDE_POSITIONS, (x, index) => {
    const drawing = house({ ...houseVariants[index % 4], height: 100 + (index % 3) * 18 });
    return (
      place(x + 74, 545, leafTree(110 + (index % 3) * 24, TREE_COLORS[index % 5])) +
      place(x, 550, index % 2 ? mirror(drawing) : drawing, 0.85)
    );
  }),
  skyline: repeat(SIDE_POSITIONS, (x, index) => {
    const color = [PALE_BLUE, PEACH, GREY, SAND, PINK][index % 5];
    return (
      place(x - 30, 560, skyscraper({ color, height: 190 + ((index * 53) % 90) })) +
      place(x + 48, 556, house({ ...houseVariants[(index + 1) % 4], height: 112 }), 0.7) +
      place(x + 2, 560, leafTree(96, TREE_COLORS[index % 5]))
    );
  }),
  palms: repeat(SIDE_POSITIONS, (x, index) => place(x, 560, palm(130 + ((index * 37) % 80), index % 2 ? 16 : -16))),
};

/** The clock tower, in the coordinates of the page: the clock sits at 400, 200. */
const ROOFS = {
  spire: (color) =>
    paint(color, 'M308 124L400 0L492 124Z') +
    pen(
      scallops(376, 424, 42, 12) +
        scallops(357, 443, 66, 14) +
        scallops(338, 464, 90, 14) +
        scallops(322, 478, 110, 13),
    ) +
    pen('M400 0V-20', 4) +
    paint(GOLD, disc(400, -22, 5)),
  snowy: (color) =>
    paint(color, 'M308 124L400 0L492 124Z') +
    paint(WHITE, 'M400 0L448 65Q438 84 428 68Q420 94 410 74Q400 102 390 76Q380 90 372 68Q362 82 352 65Z') +
    pen('M400 0V-20', 4) +
    paint(GOLD, disc(400, -22, 5)),
  pagoda: (color) =>
    paint(GOLD, 'M394 36L400 -18L406 36Z') +
    paint(color, 'M312 78Q350 66 364 32H436Q450 66 488 78Q480 90 466 88H334Q320 90 312 78Z') +
    paint(WHITE, box(346, 88, 108, 12)) +
    paint(color, 'M290 128Q336 116 350 98H450Q464 116 510 128Q500 140 484 138H316Q300 140 290 128Z') +
    pen(
      'M376 36Q370 62 352 82M400 36V84M424 36Q430 62 448 82M366 102Q356 122 336 134M400 102V134M434 102Q444 122 464 134',
    ),
  dome: (color) =>
    paint(color, 'M326 118Q318 50 400 10Q482 50 474 118Z') +
    pen('M400 10V118M400 10Q350 60 356 118M400 10Q450 60 444 118') +
    paint(GOLD, box(320, 110, 160, 14)) +
    pen('M400 10V-14', 4) +
    paint(GOLD, disc(400, -16, 6)),
  onion: (color) =>
    paint(color, 'M350 112Q300 66 360 32Q390 20 400 -4Q410 20 440 32Q500 66 450 112Z') +
    pen('M400 4V112M384 14Q340 64 376 112M416 14Q460 64 424 112') +
    paint(WHITE, box(330, 110, 140, 14)) +
    pen('M400 -4V-30M391 -21H409', 3.5),
  flat: (color) =>
    paint(color, `${box(322, 104, 156, 20)}${box(340, 78, 120, 26)}${box(366, 46, 68, 32)}`) +
    windows([350, 368, 386, 404, 422, 440], [84], 9, 14) +
    pen('M400 46V-18', 5) +
    paint(RED, disc(400, -20, 5)),
  thatch: (color) =>
    paint(
      color,
      'M294 138L400 4L506 138Q490 146 476 136Q458 148 440 138Q420 148 400 138Q380 148 360 138Q342 148 324 136Q308 146 294 138Z',
    ) +
    pen(
      'M326 126L388 34M352 128L395 50M380 128L399 66M420 128L403 66M448 128L406 50M474 126L412 34M390 -8L406 16M410 -8L394 16',
    ),
  pediment: (color) =>
    paint(color, 'M308 102L400 40L492 102Z') +
    paint(GOLD, disc(400, 78, 11)) +
    paint(WHITE, box(312, 102, 176, 20)) +
    pen('M336 102v20M360 102v20M384 102v20M408 102v20M432 102v20M456 102v20'),
  belfry: (color) =>
    paint(WHITE, box(336, 64, 128, 58)) +
    paint(YELLOW, arch(362, 122, 24, 44) + arch(400, 122, 24, 44) + arch(438, 122, 24, 44)) +
    paint(color, 'M322 66L400 -24L478 66Z') +
    pen(scallops(380, 420, 10, 10) + scallops(362, 438, 30, 13) + scallops(342, 458, 52, 13)) +
    pen('M400 -24V-46', 4),
  /** The belfry of Big Ben. */
  gothic: (color) =>
    paint(SAND, box(338, 78, 124, 46)) +
    paint(
      YELLOW,
      repeat([350, 367, 384, 400, 416, 433, 450], (x) => arch(x, 120, 11, 34)),
    ) +
    paint(color, 'M330 78L362 40H438L470 78Z') +
    paint(SAND, box(366, 20, 68, 20)) +
    paint(color, 'M358 20L400 -38L442 20Z') +
    paint(GOLD, `${disc(400, -41, 5)}M330 78l5 -22l5 22ZM460 78l5 -22l5 22Z`) +
    pen('M350 62H450M374 2H426M386 -16H414'),
};
/** Colours and edges around the clock that make a tower local. */
const WALLS = {
  bricks: () =>
    pen(
      'M340 150h16M444 148h16M342 282h18M436 290h18M340 312h12M446 322h14M342 372h18M440 380h14M340 396h14M346 452h18M436 444h18M342 480h14M410 470h12M342 500h20',
    ),
  courses: (trim) => tint(trim, `${box(332, 274, 136, 10)}${box(332, 348, 136, 10)}${box(332, 440, 136, 10)}`),
  columns: (trim) =>
    tint(trim, `${box(338, 272, 12, 320)}${box(450, 272, 12, 320)}`) +
    pen('M338 272V592M350 272V592M450 272V592M462 272V592'),
  gothic: (trim) =>
    paint(trim, box(332, 132, 136, 136)) +
    pen('M344 276V592M356 276V592M368 276V592M432 276V592M444 276V592M456 276V592M330 276H470M330 350H470M330 440H470'),
};
/** @param {{wall: string, trim?: string, roof: string, shape: keyof typeof ROOFS, pattern?: keyof typeof WALLS, name?: string}} tower */
export const clockTower = ({ wall, trim = WHITE, roof, shape, pattern = 'bricks', name }) =>
  paint(wall, box(330, 120, 140, 480)) +
  WALLS[pattern](trim) +
  ROOFS[shape](roof) +
  (name ? paint(WHITE, box(352, 262, 96, 22)) + lettering(name, 402 - name.length * 7, 266, 1, 3) : '');
