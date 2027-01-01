/**
 * One run of the jump-and-run game, from the start to the first collision; no DOM. Lengths are units of the
 * page's SVG, `distance` is how far the animal has come, and obstacles stand still at their place `at`.
 */

const START_SPEED = 300;
const MAX_SPEED = 520;
const ACCELERATION = 4;
/** Together: about 125 units high and 0.72 seconds long. */
const JUMP_SPEED = 694;
const GRAVITY = 1929;
/** Narrower than the drawings, so that a near miss counts as one. */
const RUNNER_WIDTH = 44;
/** A tap just before landing still counts. */
const EARLY_JUMP_S = 0.12;
const FIRST_OBSTACLE_AT = 700;
/** In seconds, so that faster runs have longer gaps. */
const MIN_GAP_S = 1.1;
const EXTRA_GAP_S = 1.2;
const UNITS_PER_POINT = 50;

/** `fromSpeed` keeps the harder ones for later. obstacles.js has a picture for each. */
export const OBSTACLES = {
  gift: { width: 40, height: 38, fromSpeed: 0 },
  partyHat: { width: 32, height: 48, fromSpeed: 0 },
  snowball: { width: 42, height: 36, fromSpeed: 0 },
  rocket: { width: 24, height: 58, fromSpeed: 340 },
  gifts: { width: 72, height: 38, fromSpeed: 380 },
};

export class Run {
  distance = 0;
  /** How high the animal is above the ground. */
  height = 0;
  isOver = false;
  /** @type {{kind: string, at: number}[]} from left to right, `at` is the middle */
  obstacles = [];
  #speed = START_SPEED;
  #climbSpeed = 0;
  #earlyJumpS = 0;
  #random;

  /** @param {() => number} [random] replaceable for tests */
  constructor(random = Math.random) {
    this.#random = random;
  }

  get score() {
    return Math.floor(this.distance / UNITS_PER_POINT);
  }

  get isOnGround() {
    return this.height === 0 && this.#climbSpeed === 0;
  }

  jump() {
    if (this.isOnGround) this.#climbSpeed = JUMP_SPEED;
    else this.#earlyJumpS = EARLY_JUMP_S;
  }

  /**
   * @param {number} seconds since the last call; keep it short, or the animal passes through obstacles
   * @param {{behind: number, ahead: number}} view how far one sees from the animal to both sides
   */
  advance(seconds, view) {
    if (this.isOver) return;
    this.#speed = Math.min(this.#speed + ACCELERATION * seconds, MAX_SPEED);
    this.distance += this.#speed * seconds;
    this.#fly(seconds);
    this.#updateObstacles(view);
    this.isOver = this.obstacles.some((obstacle) => this.#touches(obstacle));
  }

  #fly(seconds) {
    this.#earlyJumpS = Math.max(this.#earlyJumpS - seconds, 0);
    if (this.isOnGround) return;
    this.height += this.#climbSpeed * seconds - (GRAVITY * seconds ** 2) / 2;
    this.#climbSpeed -= GRAVITY * seconds;
    if (this.height > 0) return;
    this.height = 0;
    this.#climbSpeed = 0;
    if (this.#earlyJumpS > 0) this.jump();
  }

  #updateObstacles({ behind, ahead }) {
    const isInView = ({ kind, at }) => at + OBSTACLES[kind].width / 2 > this.distance - behind;
    this.obstacles = this.obstacles.filter(isInView);
    // Added before they come into view, so that they never pop up.
    while ((this.obstacles.at(-1)?.at ?? 0) < this.distance + ahead) this.obstacles.push(this.#nextObstacle());
  }

  #nextObstacle() {
    const kinds = Object.keys(OBSTACLES).filter((kind) => OBSTACLES[kind].fromSpeed <= this.#speed);
    const kind = kinds[Math.floor(this.#random() * kinds.length)];
    const last = this.obstacles.at(-1);
    const gap = this.#speed * (MIN_GAP_S + this.#random() * EXTRA_GAP_S);
    // Without a last one, the run has just begun, or the next one is due beyond the view.
    const at = last ? last.at + gap : Math.max(FIRST_OBSTACLE_AT, this.distance + gap);
    return { kind, at };
  }

  #touches({ kind, at }) {
    const { width, height } = OBSTACLES[kind];
    return this.height < height && Math.abs(at - this.distance) < (width + RUNNER_WIDTH) / 2;
  }
}
