import { cities } from '../cities.js';
import * as life from './creatures.js';
import * as sights from './landmarks.js';
import {
  BLUE,
  BROWN,
  DARK_BLUE,
  DARK_GREY,
  DARK_RED,
  GOLD,
  GREEN,
  GREY,
  mirror,
  ORANGE,
  PALE_BLUE,
  PEACH,
  PINK,
  paint,
  pen,
  place,
  RED,
  SAND,
  TEAL,
  WHITE,
  YELLOW,
} from './pen.js';
import * as props from './props.js';
import * as vehicles from './vehicles.js';

/** Phones show about 280 units to each side of the tower at x = 400. */
const LEFT = [224, 536];
const RIGHT = [578, 540];
const FRONT_LEFT = [188, 594];
const FRONT_RIGHT = [612, 594];

/** Colours for the ground textures named in cities.js. */
const GROUND_COLORS = { snow: WHITE, sand: '#f5e2b8', waves: '#a5cdea', grass: '#b9d59c' };

const VILLAGE = {
  tower: { wall: PEACH, roof: RED, shape: 'snowy' },
  left:
    place(-66, -4, life.cypress(150)) +
    place(-62, 2, props.house(props.houseVariants[0]), 0.9) +
    place(52, 6, props.house({ ...props.houseVariants[1], height: 104 }), 0.9),
  right:
    place(-58, 2, props.house({ ...props.houseVariants[2], height: 108 }), 0.9) +
    place(52, 0, mirror(props.house(props.houseVariants[3])), 0.9),
  front: [
    place(-34, 0, props.leafTree(104, RED)) + place(24, 0, props.leafTree(80, GREEN)),
    place(-30, 0, life.snowman) + place(40, 0, props.leafTree(96, YELLOW)),
  ],
};

/**
 * What makes each city recognizable: `left` and `right` of the tower its sights, in `front` its
 * animals, vehicles and food, and `behind` everything a mountain or a second sight.
 */
const SCENES = {
  'Pacific/Kiritimati': {
    tower: { wall: SAND, roof: BROWN, shape: 'thatch', pattern: 'courses', trim: TEAL },
    behind: place(590, 440, sights.risingSun, 1.1),
    left: sights.palms,
    right: sights.meetingHouse,
    front: [
      place(-46, 0, props.flag('kiribati')) + place(34, 0, life.crab, 0.8),
      vehicles.sailingBoat(BROWN, WHITE, RED),
    ],
  },
  'Pacific/Auckland': {
    tower: { wall: ORANGE, roof: DARK_RED, shape: 'spire' },
    behind: place(590, 545, sights.rangitoto, 2),
    left: sights.skyTower,
    right:
      place(-36, 0, vehicles.sailingBoat(RED, WHITE, BLUE), 1.45) +
      place(58, -12, vehicles.sailingBoat(WHITE, YELLOW, WHITE)),
    front: [place(-62, 0, props.flag('newZealand'), 0.8) + place(38, 0, life.kiwi, 0.95), life.sheep],
  },
  'Pacific/Fiji': {
    tower: { wall: PEACH, roof: BROWN, shape: 'thatch' },
    left: place(-64, 0, props.palm(190, -14)) + place(22, 0, sights.bure),
    right: place(-10, 0, sights.palms) + place(-10, 0, props.flag('fiji'), 1.2),
    front: [life.turtle, vehicles.sailingBoat(BROWN, ORANGE, YELLOW)],
  },
  'Australia/Sydney': {
    tower: { wall: SAND, roof: TEAL, shape: 'pediment', pattern: 'courses' },
    left: sights.operaHouse,
    right: sights.harbourBridge,
    front: [life.kangaroo, vehicles.ferry(GREEN, YELLOW)],
  },
  'Australia/Brisbane': {
    tower: { wall: SAND, roof: TEAL, shape: 'pediment', pattern: 'columns' },
    behind: place(300, 400, sights.ferrisWheel(70, WHITE)),
    left: sights.storyBridge,
    right: life.koalaTree,
    front: [life.ibis, vehicles.ferry(BLUE, WHITE)],
  },
  'Asia/Seoul': {
    tower: { wall: WHITE, roof: TEAL, shape: 'pagoda', pattern: 'columns', trim: RED },
    left: sights.seoulTower,
    right: sights.palaceGate,
    front: [
      place(-30, 0, life.hanbok) + place(44, 0, life.lantern(BLUE)),
      place(-30, 0, life.lantern(RED)) + place(28, 0, life.lantern(YELLOW)),
    ],
  },
  'Asia/Tokyo': {
    tower: { wall: WHITE, roof: DARK_BLUE, shape: 'pagoda', pattern: 'columns', trim: RED },
    behind: place(590, 545, sights.fuji, 1.9),
    left: place(12, 0, sights.tokyoTower),
    right: place(-14, 0, sights.torii) + place(74, 4, life.cherryTree, 0.9),
    front: [life.luckyCat, vehicles.bulletTrain],
  },
  'Asia/Shanghai': {
    tower: { wall: PEACH, roof: RED, shape: 'pagoda' },
    left: sights.pearlTower,
    right: sights.pudong,
    front: [vehicles.junk, place(-32, 0, life.lantern(RED)) + place(30, 0, life.lantern(RED))],
  },
  'Asia/Bangkok': {
    tower: { wall: WHITE, roof: ORANGE, shape: 'pagoda', pattern: 'columns', trim: GOLD },
    left: sights.watArun,
    right: sights.grandPalace,
    front: [life.elephant, vehicles.threeWheeler(BLUE, YELLOW)],
  },
  'Asia/Jakarta': {
    tower: { wall: WHITE, roof: RED, shape: 'pagoda', pattern: 'courses', trim: RED },
    left: sights.monas,
    right: sights.gadangHouse,
    front: [life.ondelOndelPair, vehicles.threeWheeler(ORANGE, ORANGE)],
  },
  'Asia/Dhaka': {
    tower: { wall: DARK_RED, roof: WHITE, shape: 'dome', pattern: 'columns' },
    left: sights.parliamentOfDhaka,
    right: sights.shaheedMinar,
    front: [place(-64, 0, props.flag('bangladesh'), 0.8), vehicles.rickshaw],
  },
  'Asia/Kolkata': {
    tower: { wall: DARK_RED, roof: WHITE, shape: 'dome', pattern: 'courses' },
    left: sights.howrahBridge,
    right: sights.victoriaMemorial,
    front: [vehicles.taxi(GOLD), vehicles.tram(BLUE, WHITE)],
  },
  'Asia/Almaty': {
    tower: { wall: YELLOW, roof: TEAL, shape: 'onion', pattern: 'courses' },
    behind: place(225, 545, sights.snowyMountains, 2.3) + place(600, 545, sights.snowyMountains, 2.2),
    left: sights.kokTobe,
    right: sights.ascensionCathedral,
    front: [place(-44, 0, props.flag('kazakhstan')) + place(44, 0, life.apple, 0.8), life.yurt],
  },
  'Asia/Dubai': {
    tower: { wall: SAND, roof: GOLD, shape: 'dome', pattern: 'courses', trim: TEAL },
    left: sights.burjKhalifa,
    right: sights.burjAlArab,
    front: [life.camel, place(0, 0, sights.museumOfTheFuture, 0.75)],
  },
  'Europe/Istanbul': {
    tower: { wall: GREY, roof: BLUE, shape: 'dome', pattern: 'courses' },
    left: sights.blueMosque,
    right: sights.galataTower,
    front: [place(10, 0, life.cat(ORANGE)), vehicles.tram(RED, WHITE)],
  },
  'Africa/Nairobi': {
    tower: { wall: ORANGE, roof: BROWN, shape: 'flat', pattern: 'courses', trim: GREEN },
    left: sights.kicc,
    right: place(20, 0, life.acaciaAndGiraffe, 1.1),
    front: [life.lion, life.zebra],
  },
  'Europe/Athens': {
    tower: { wall: WHITE, roof: ORANGE, shape: 'pediment', pattern: 'columns', trim: GREY },
    left: sights.parthenon,
    right: place(-18, 0, sights.greekChurch) + place(-88, 0, life.cypress(150)) + place(82, 0, life.cypress(170)),
    front: [life.owl, life.amphora],
  },
  'Africa/Cairo': {
    tower: { wall: SAND, roof: GREEN, shape: 'dome', pattern: 'courses', trim: DARK_RED },
    left: sights.pyramids,
    right: place(-10, 0, sights.cairoTower) + place(66, 0, props.palm(130, 14)),
    front: [sights.sphinx, mirror(life.camel)],
  },
  'Europe/Kiev': {
    tower: { wall: WHITE, roof: GOLD, shape: 'onion', pattern: 'columns', trim: BLUE },
    left: sights.goldenDomedMonastery,
    right: sights.motherland,
    front: [life.sunflowers, life.paintedEgg],
  },
  'Europe/Berlin': {
    tower: { wall: DARK_RED, roof: TEAL, shape: 'spire' },
    left: sights.brandenburgGate,
    right: sights.berlinTvTower,
    front: [place(0, 0, life.bear(BROWN), 0.9), vehicles.bus(GOLD)],
  },
  'Europe/Paris': {
    tower: { wall: SAND, roof: BLUE, shape: 'belfry', pattern: 'courses' },
    left: sights.eiffelTower,
    right: sights.arcDeTriomphe,
    front: [place(24, 0, life.cafe, 0.95), vehicles.bicycle(RED, vehicles.baguettes)],
  },
  'Europe/Madrid': {
    tower: { wall: ORANGE, roof: DARK_GREY, shape: 'belfry' },
    left: sights.puertaDeAlcala,
    right: sights.leaningTowers,
    front: [life.bearAndStrawberryTree, place(-30, 0, life.football) + place(30, 0, life.flamencoFan)],
  },
  'Europe/Rome': {
    tower: { wall: ORANGE, roof: SAND, shape: 'pediment', pattern: 'courses' },
    left: sights.colosseum,
    right: place(-82, 2, life.umbrellaPine(190)) + sights.stPeters,
    front: [place(0, 0, vehicles.scooter, 1.1), life.pizza],
  },
  'Europe/Amsterdam': {
    tower: { wall: DARK_RED, roof: TEAL, shape: 'spire', pattern: 'courses' },
    left: sights.canalHouses,
    right: sights.windmill,
    front: [vehicles.bicycle(BLUE), life.tulips],
  },
  'Europe/Warsaw': {
    tower: { wall: ORANGE, roof: DARK_RED, shape: 'spire', pattern: 'columns' },
    left: sights.palaceOfCulture,
    right: sights.sigismundColumn,
    front: [place(10, 0, life.mermaid, 1.05), vehicles.tram(YELLOW, RED)],
  },
  'Europe/London': {
    tower: { wall: SAND, roof: DARK_BLUE, shape: 'gothic', pattern: 'gothic', trim: GOLD },
    left: sights.londonEye,
    right: sights.towerBridge,
    front: [place(0, 0, vehicles.bus(RED), 1.1), place(-34, 0, life.telephoneBox) + place(34, 0, life.queensGuard)],
  },
  'Atlantic/Azores': {
    tower: { wall: WHITE, roof: DARK_RED, shape: 'belfry', pattern: 'columns', trim: DARK_GREY },
    behind: place(566, 545, sights.craterLakes, 1.85),
    left: sights.cityGates,
    right: place(66, 0, sights.lighthouse),
    front: [life.hydrangeas, life.whale],
  },
  'America/Noronha': {
    tower: { wall: YELLOW, roof: BROWN, shape: 'thatch', pattern: 'courses', trim: GREEN },
    left: place(0, 0, sights.morroDoPico, 1.1),
    right: place(-26, 0, sights.twoBrothers, 1.7) + place(76, 0, props.palm(200, 10)),
    front: [life.dolphin, place(-70, 0, props.flag('brazil'), 0.75) + place(30, 0, life.turtle, 0.85)],
  },
  'America/Sao_Paulo': {
    tower: { wall: GREY, roof: RED, shape: 'flat', pattern: 'columns' },
    behind: place(224, 470, sights.altinoArantes),
    left: sights.masp,
    right: sights.cableBridge,
    front: [life.coffeeCup, place(-66, 0, props.flag('brazil'), 0.75) + place(30, 0, life.football)],
  },
  'America/Argentina/Buenos_Aires': {
    tower: { wall: PEACH, roof: BLUE, shape: 'pediment', pattern: 'courses', trim: BLUE },
    left: place(-48, 0, sights.obelisk) + place(48, 0, sights.laBoca),
    right: sights.womansBridge,
    front: [life.tangoCouple, place(-28, 0, life.mate) + place(38, 0, life.football)],
  },
  'America/Puerto_Rico': {
    tower: { wall: YELLOW, roof: DARK_RED, shape: 'belfry', pattern: 'courses' },
    left: sights.sentryBox,
    right: sights.oldSanJuan,
    front: [life.frog, place(-44, 0, props.flag('puertoRico')) + place(50, 0, life.hibiscus())],
  },
  'America/New_York': {
    tower: { wall: DARK_RED, roof: GREY, shape: 'flat', pattern: 'columns', trim: SAND },
    left: place(-38, 0, sights.empireState) + place(58, 0, sights.chryslerBuilding),
    right: sights.statueOfLiberty,
    front: [place(0, 0, vehicles.taxi(GOLD, vehicles.chequers), 1.1), life.hotDog],
  },
  'America/Chicago': {
    tower: { wall: ORANGE, roof: WHITE, shape: 'flat', pattern: 'bricks' },
    behind: place(600, 545, sights.marinaCity, 1.5),
    left: sights.willisTower,
    right: sights.theBean,
    front: [vehicles.elevatedTrain, place(18, 0, props.flag('chicago'), 0.8)],
  },
  'America/Mexico_City': {
    tower: { wall: PINK, roof: ORANGE, shape: 'dome', pattern: 'courses', trim: YELLOW },
    behind: place(600, 545, sights.popocatepetl, 1.6),
    left: sights.angelOfIndependence,
    right: sights.sunPyramid,
    front: [life.cactusWithSombrero, life.sugarSkull],
  },
  'America/Denver': {
    tower: { wall: DARK_RED, roof: TEAL, shape: 'pediment', pattern: 'bricks' },
    behind: place(600, 545, sights.snowyMountains, 2.2),
    left:
      place(0, 0, sights.snowyMountains, 1.2) +
      place(-70, 4, props.leafTree(110, GREEN)) +
      place(74, 4, props.leafTree(90, YELLOW)),
    right: sights.capitol,
    front: [life.bear(BLUE), place(48, 0, life.skis)],
  },
  'America/Los_Angeles': {
    tower: { wall: WHITE, roof: TEAL, shape: 'flat', pattern: 'columns', trim: PEACH },
    left:
      place(0, 0, sights.hollywoodSign, 1.05) +
      place(-58, 6, props.palm(44, -6), 0.8) +
      place(62, 6, props.palm(40, 6), 0.8),
    right: place(-84, 0, props.palm(230, 12)) + place(0, -10, sights.observatory) + place(90, 0, props.palm(190, -10)),
    front: [
      place(0, 0, vehicles.convertible, 1.15),
      place(-30, 0, life.clapperboard) + place(50, 0, sights.walkOfFameStar, 0.8),
    ],
  },
  'America/Anchorage': {
    tower: { wall: BROWN, roof: TEAL, shape: 'snowy', pattern: 'courses', trim: ORANGE },
    behind:
      place(220, 190, sights.northernLights) +
      place(600, 180, sights.northernLights) +
      place(600, 545, sights.snowyMountains, 2),
    left: sights.logCabin + place(0, -196, vehicles.floatPlane),
    right:
      place(-50, 0, props.leafTree(170, GREEN)) +
      place(14, 4, props.leafTree(130, TEAL)) +
      place(72, 0, props.leafTree(160, GREEN)),
    front: [place(0, 0, life.moose, 0.95), life.husky],
  },
  'Pacific/Honolulu': {
    tower: { wall: SAND, roof: TEAL, shape: 'belfry', pattern: 'courses', trim: WHITE, name: 'ALOHA' },
    behind: place(584, 545, sights.rainbow, 1.9),
    left: sights.diamondHead + place(-60, 6, props.palm(170, -12)),
    right: place(-44, 0, life.surfboards, 1.15) + place(44, 0, props.palm(220, 16)),
    front: [life.hibiscus(), life.ukulele],
  },
  'Pacific/Pago_Pago': {
    tower: { wall: WHITE, roof: BROWN, shape: 'thatch', pattern: 'columns', trim: RED },
    behind: place(540, 250, life.fruitBat),
    left: sights.fale,
    right: place(0, 0, sights.rainmaker, 1.1),
    front: [place(-40, 0, props.flag('samoa')) + place(46, 0, life.hibiscus(PINK), 0.8), vehicles.outriggerCanoe],
  },
};

const CLOUD =
  'M0 0H118Q142 -4 136 -26Q128 -44 108 -36Q106 -66 78 -66Q56 -66 50 -48Q28 -62 16 -42Q12 -34 14 -28Q-14 -32 -16 -12Q-14 0 0 0Z';
const CURLS =
  'M30 -14q-14 0 -12 -14q8 -12 18 -2q2 8 -6 8M74 -20q-18 2 -18 -16q6 -16 22 -8q8 12 -4 16q-8 -2 -4 -8M108 -10q-10 0 -8 -10q8 -8 14 0';
const cloud = (x, y, color) => place(x, y, paint(color, CLOUD) + pen(CURLS));
const CLOUDS =
  cloud(52, 190, BLUE) +
  cloud(600, 140, PALE_BLUE) +
  cloud(-340, 120, PALE_BLUE) +
  cloud(-760, 200, BLUE) +
  cloud(940, 210, BLUE) +
  cloud(1330, 130, PALE_BLUE);

/** Both ends cut through the same tree of the village, and between two houses of the city: see `surroundings`. */
const LAP = { start: -648, length: 2420 };

/** The scene of a time zone from cities.js, or of the village for null. See Town.showScene. */
export function drawDoodle(timeZone) {
  const { tower, behind = '', left, right, front } = timeZone === null ? VILLAGE : SCENES[timeZone];
  const { backdrop = 'village', ground = 'snow' } = cities[timeZone] ?? {};
  return {
    clouds: CLOUDS,
    scenery: behind + props.surroundings[backdrop] + place(...LEFT, left) + place(...RIGHT, right),
    tower: props.clockTower(tower),
    foreground: place(...FRONT_LEFT, front[0]) + place(...FRONT_RIGHT, front[1]),
    ground,
    groundColor: GROUND_COLORS[ground],
    lap: LAP,
  };
}
