import { BURSTS, FRAGMENTS, sparkAt, TAP_STARS } from './bursts.js';
import { SHOW_DURATION_S, SHOWS } from './shows.js';

/** Upper bound that keeps old phones smooth when children tap a lot. */
export const MAX_SPARKS = 900;
const ROCKET_FLIGHT_S = 1.1;
const ROCKET_TAIL_S = 0.09;
const ROCKET_WIDTH = 7;
/** Radius of a burst as a part of the shorter side of the window. */
const RADIUS = [0.19, 0.27];
/** The burst radius in pixels for which the widths in bursts.js are made; larger bursts get bolder sparks. */
const REFERENCE_RADIUS = 100;
/** The age at which a burst looks best, for the still picture. */
const STILL_AGE = 0.45;
/** The still picture: kind and place, as parts of the window. Pictures stay below the large year. */
const STILL_BURSTS = [
  ['willow', 0.1, 0.16],
  ['peony', 0.5, 0.16],
  ['flower', 0.9, 0.16],
  ['heart', 0.17, 0.5],
  ['star', 0.83, 0.5],
];

const mix = (from, to, part) => from + (to - from) * part;

/** A drop shape: round at the head and thin at the tail, bent through the point between them. */
function drawComet(context, head, middle, tail, width) {
  const length = Math.hypot(head.x - middle.x, head.y - middle.y) || 1;
  const sideX = (-(head.y - middle.y) / length) * (width / 2);
  const sideY = ((head.x - middle.x) / length) * (width / 2);
  // The control point that makes the curve pass through the middle.
  const bendX = 2 * middle.x - (head.x + tail.x) / 2;
  const bendY = 2 * middle.y - (head.y + tail.y) / 2;
  context.beginPath();
  context.moveTo(tail.x, tail.y);
  context.quadraticCurveTo(bendX + sideX / 2, bendY + sideY / 2, head.x + sideX, head.y + sideY);
  context.lineTo(head.x - sideX, head.y - sideY);
  context.quadraticCurveTo(bendX - sideX / 2, bendY - sideY / 2, tail.x, tail.y);
  // In the same direction as the tail: otherwise the overlap would stay empty.
  context.moveTo(head.x + width / 2, head.y);
  context.arc(head.x, head.y, width / 2, 0, Math.PI * 2, true);
  context.fill();
}

/** A star with four points. */
export function drawSparkle(context, x, y, size) {
  context.beginPath();
  context.moveTo(x, y - size);
  context.quadraticCurveTo(x, y, x + size, y);
  context.quadraticCurveTo(x, y, x, y + size);
  context.quadraticCurveTo(x, y, x - size, y);
  context.quadraticCurveTo(x, y, x, y - size);
  context.fill();
}

/** Rockets and sparks. Time passes only through update(), and nothing here knows the page. */
export class Fireworks {
  #onBurst;
  #onSplit;
  #random;
  #colors = { star: '#000', sparks: ['#000'] };
  #width = 0;
  #height = 0;
  #rockets = [];
  #sparks = [];
  #isRunning = false;
  #upcomingShows = [];
  #show = SHOWS[0];
  #showTimeLeft = 0;
  #pauseLeft = 0;

  /**
   * @param {object} [options]
   * @param {(burst: {x: number, y: number, kind: string, sound: string}) => void} [options.onBurst]
   * @param {(split: {x: number, sound: string}) => void} [options.onSplit] once for all sparks of a burst
   * @param {() => number} [options.random] for tests
   */
  constructor({ onBurst = () => {}, onSplit = () => {}, random = Math.random } = {}) {
    this.#onBurst = onBurst;
    this.#onSplit = onSplit;
    this.#random = random;
  }

  resize(width, height) {
    this.#width = width;
    this.#height = height;
  }

  /** Whether anything moves. */
  get isActive() {
    return this.#isRunning || this.#rockets.length > 0 || this.#sparks.length > 0;
  }

  /** @param {{star: string, sparks: string[]}} colors */
  setColors(colors) {
    this.#colors = colors;
  }

  start() {
    this.stop();
    this.#upcomingShows = [...SHOWS];
    this.#isRunning = true;
  }

  stop() {
    this.#isRunning = false;
    this.#rockets = [];
    this.#sparks = [];
    this.#upcomingShows = [];
    this.#showTimeLeft = 0;
    this.#pauseLeft = 0;
  }

  /** Sends up a rocket that bursts at (x, y), by default one that fits the current show. */
  launch(x, y, { kind = this.#pick(this.#show.kinds), fromX = x, delay = 0 } = {}) {
    this.#rockets.push({ x, y, fromX, kind, color: this.#pick(this.#colors.sparks), age: -delay });
  }

  /** Scatters little stars at once, without a rocket or a sound. */
  scatterStars(x, y) {
    this.#addSparks(TAP_STARS, x, y, this.#radius());
  }

  update(elapsed) {
    if (this.#isRunning) this.#continueShow(elapsed);

    for (const rocket of this.#rockets) rocket.age += elapsed;
    const arrived = this.#rockets.filter(({ age }) => age >= ROCKET_FLIGHT_S);
    this.#rockets = this.#rockets.filter(({ age }) => age < ROCKET_FLIGHT_S);

    for (const spark of this.#sparks) spark.age += elapsed;
    const ended = this.#sparks.filter(({ age, life }) => age >= life);
    this.#sparks = this.#sparks.filter(({ age, life }) => age < life);

    const splitting = ended.filter(({ splitsInto }) => splitsInto);
    for (const spark of splitting) this.#split(spark);
    // Sparks remember the centre of their burst: one sound for each centre.
    const splitAt = new Map(splitting.map(({ x, splitsInto }) => [x, FRAGMENTS[splitsInto].sound]));
    for (const [x, sound] of splitAt) this.#onSplit({ x, sound });
    for (const rocket of arrived) this.#burst(rocket);
  }

  draw(context) {
    for (const rocket of this.#rockets) if (rocket.age > 0) this.#drawRocket(context, rocket);
    for (const spark of this.#sparks) this.#drawSpark(context, spark);
    context.globalAlpha = 1;
  }

  /** One burst of several kinds at its most beautiful moment, for visitors who prefer no motion. */
  drawStill(context) {
    this.#sparks = [];
    for (const [kind, x, y] of STILL_BURSTS) {
      this.#addSparks(BURSTS[kind], x * this.#width, y * this.#height, this.#radius() * 0.7);
    }
    for (const spark of this.#sparks) spark.age = spark.life * STILL_AGE;
    this.draw(context);
    this.#sparks = [];
  }

  #continueShow(elapsed) {
    this.#showTimeLeft -= elapsed;
    this.#pauseLeft -= elapsed;
    if (this.#showTimeLeft <= 0) {
      this.#show = this.#nextShow();
      this.#showTimeLeft = SHOW_DURATION_S;
    }
    if (this.#pauseLeft > 0) return;
    const { kinds, formations, pause } = this.#show;
    const kind = this.#pick(kinds);
    for (const { x, y, fromX = x, delay } of this.#pick(formations)(this.#random)) {
      this.launch(x * this.#width, y * this.#height, { kind, fromX: fromX * this.#width, delay });
    }
    this.#pauseLeft = mix(...pause, this.#random());
  }

  /** The first round follows the list; later ones are shuffled, without the same show twice in a row. */
  #nextShow() {
    if (this.#upcomingShows.length === 0) {
      this.#upcomingShows = [...this.#shuffle(SHOWS.filter((show) => show !== this.#show)), this.#show];
    }
    return this.#upcomingShows.shift();
  }

  #burst({ x, y, kind }) {
    this.#onBurst({ x, y, kind, sound: BURSTS[kind].sound });
    this.#addSparks(BURSTS[kind], x, y, this.#radius());
  }

  #split(spark) {
    const { x, y } = sparkAt(spark, spark.life);
    this.#addSparks(FRAGMENTS[spark.splitsInto], x, y, spark.radius);
  }

  #addSparks(burst, x, y, unit) {
    const { sparks, size, gold, width, ...flight } = burst;
    const added = sparks(this.#random);
    if (this.#sparks.length + added.length > MAX_SPARKS) return;
    const colors = gold ? [this.#colors.star] : this.#twoColors();
    for (const { dx, dy, tone } of added) {
      this.#sparks.push({
        ...flight,
        x,
        y,
        dx,
        dy,
        radius: unit * size,
        width: width * Math.max(unit / REFERENCE_RADIUS, 1),
        color: colors[tone] ?? colors[0],
        age: 0,
      });
    }
  }

  #drawRocket(context, { x, y, fromX, color, age }) {
    const at = (time) => {
      // Slows down towards the top.
      const part = 1 - (1 - Math.max(time, 0) / ROCKET_FLIGHT_S) ** 2;
      return { x: mix(fromX, x, part), y: mix(this.#height, y, part) };
    };
    context.fillStyle = color;
    context.globalAlpha = 1;
    drawComet(context, at(age), at(age - ROCKET_TAIL_S / 2), at(age - ROCKET_TAIL_S), ROCKET_WIDTH);
  }

  #drawSpark(context, spark) {
    const { age, life, trail, width, color, splitsInto } = spark;
    const part = age / life;
    const head = sparkAt(spark, age);
    context.fillStyle = color;
    // Fades late: pale ink is hard to see on paper.
    context.globalAlpha = splitsInto ? 1 : 1 - part ** 3;
    if (trail === 0) {
      // Each spark twinkles in its own rhythm.
      drawSparkle(context, head.x, head.y, width * (0.75 + 0.45 * Math.sin(age * 9 + spark.dx * 20)));
      return;
    }
    const middle = sparkAt(spark, Math.max(age - trail / 2, 0));
    const tail = sparkAt(spark, Math.max(age - trail, 0));
    drawComet(context, head, middle, tail, width * (1 - part * 0.3));
  }

  #radius() {
    return Math.min(this.#width, this.#height) * mix(...RADIUS, this.#random());
  }

  #twoColors() {
    const [first, second = first] = this.#shuffle(this.#colors.sparks);
    return [first, second];
  }

  #pick(items) {
    return items[Math.floor(this.#random() * items.length)];
  }

  #shuffle(items) {
    return items
      .map((item) => ({ item, order: this.#random() }))
      .sort((a, b) => a.order - b.order)
      .map(({ item }) => item);
  }
}
