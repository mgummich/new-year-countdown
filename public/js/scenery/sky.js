import { drawSparkle, Fireworks } from './fireworks/fireworks.js';

const STAR_COUNT = 24;
const SNOWFLAKE_COUNT = 45;
const MAX_PIXEL_RATIO = 2;
const MAX_FRAME_S = 0.05;
/** If frames take longer than this on average, the device is too slow for a sharp picture. */
const SLOW_FRAME_S = 1 / 45;
/** How much a single frame counts for the average: enough to react within a second or two, but not to one hiccup. */
const FRAME_WEIGHT = 0.03;
const FULL_CIRCLE = Math.PI * 2;

const randomBetween = (min, max) => min + Math.random() * (max - min);

/** Draws stars, snow and fireworks. With reduced motion it shows a still picture instead. */
export class Sky {
  #canvas;
  #context;
  #reducedMotion;
  #fireworks;
  #colors = { paper: '#fff', ink: '#000', star: '#000' };
  #width = 0;
  #height = 0;
  #stars = [];
  #snow = [];
  #celebrating = false;
  #snowing = true;
  #previousFrameAt = 0;
  /** Whether the canvas shows an earlier state although nothing moves. */
  #isOutdated = true;
  #averageFrame = 0;
  #maxPixelRatio = MAX_PIXEL_RATIO;

  /**
   * @param {HTMLCanvasElement} canvas
   * @param {object} [options]
   * @param {boolean} [options.reducedMotion]
   * @param {(name: string, position: {side: number}) => void} [options.onSound] `side` is -1 on the left, 1 on the right
   */
  constructor(canvas, { reducedMotion = false, onSound = () => {} } = {}) {
    this.#canvas = canvas;
    this.#context = canvas.getContext('2d');
    this.#reducedMotion = reducedMotion;
    const makeSound = ({ x, sound }) => onSound(sound, { side: (x / this.#width) * 2 - 1 });
    this.#fireworks = new Fireworks({ onBurst: makeSound, onSplit: makeSound });
  }

  start() {
    this.#resize();
    addEventListener('resize', () => this.#resize());
    if (!this.#reducedMotion) requestAnimationFrame((time) => this.#frame(time));
  }

  setCelebrating(celebrating) {
    this.#celebrating = celebrating;
    if (celebrating && !this.#reducedMotion) this.#fireworks.start();
    else this.#fireworks.stop();
    this.#refresh();
  }

  /** @param {{paper: string, ink: string, star: string, sparks: string[]}} colors */
  setColors(colors) {
    this.#colors = colors;
    this.#fireworks.setColors(colors);
    this.#refresh();
  }

  setSnowing(snowing) {
    this.#snowing = snowing;
    this.#refresh();
  }

  /** Sends a rocket straight up from the ground; it bursts at (x, y). */
  launchRocket(x, y) {
    if (!this.#reducedMotion) this.#fireworks.launch(x, y);
  }

  scatterStars(x, y) {
    if (!this.#reducedMotion) this.#fireworks.scatterStars(x, y);
  }

  #resize() {
    const ratio = Math.min(devicePixelRatio || 1, this.#maxPixelRatio);
    const scaleX = innerWidth / this.#width;
    const scaleY = innerHeight / this.#height;
    const hadSize = this.#width > 0 && this.#height > 0;
    this.#width = innerWidth;
    this.#height = innerHeight;
    this.#fireworks.resize(this.#width, this.#height);
    this.#canvas.width = this.#width * ratio;
    this.#canvas.height = this.#height * ratio;
    this.#context.setTransform(ratio, 0, 0, ratio, 0, 0);

    if (hadSize) {
      for (const item of [...this.#stars, ...this.#snow]) {
        item.x *= scaleX;
        item.y *= scaleY;
      }
    } else this.#scatter();
    this.#refresh();
  }

  #scatter() {
    this.#stars = Array.from({ length: STAR_COUNT }, () => ({
      x: randomBetween(0, this.#width),
      y: randomBetween(0, this.#height * 0.45),
      size: randomBetween(2, 7),
    }));
    this.#snow = Array.from({ length: SNOWFLAKE_COUNT }, () => ({
      x: randomBetween(0, this.#width),
      y: randomBetween(0, this.#height),
      radius: randomBetween(1.5, 5),
    }));
  }

  #frame(time) {
    // Clamp the step so that returning from a background tab does not fling everything away.
    const elapsed = Math.min((time - this.#previousFrameAt) / 1000, MAX_FRAME_S);
    this.#previousFrameAt = time;
    this.#adaptSharpness(elapsed);
    // Asked before the update, so that the frame after the last spark still removes it.
    const isMoving = this.#snowing || this.#fireworks.isActive;
    if (this.#snowing) this.#letItSnow(elapsed);
    this.#fireworks.update(elapsed);
    // Most of the time nothing moves above a city without snow: that saves the battery.
    if (isMoving || this.#isOutdated) this.#draw();
    this.#isOutdated = false;
    requestAnimationFrame((next) => this.#frame(next));
  }

  /** Filling pixels takes most of the time, so a coarser picture keeps the fireworks smooth on slow devices. */
  #adaptSharpness(elapsed) {
    this.#averageFrame += (elapsed - this.#averageFrame) * FRAME_WEIGHT;
    // Never back again: that would make the picture flicker between both.
    if (this.#averageFrame <= SLOW_FRAME_S || this.#maxPixelRatio === 1) return;
    this.#maxPixelRatio = 1;
    this.#resize();
  }

  #letItSnow(elapsed) {
    for (const flake of this.#snow) {
      flake.y += elapsed * (14 + flake.radius * 12);
      flake.x += Math.sin(flake.y / 40) * 18 * elapsed;
      if (flake.y > this.#height) {
        flake.y = -5;
        flake.x = randomBetween(0, this.#width);
      }
    }
  }

  #draw() {
    const context = this.#context;
    context.clearRect(0, 0, this.#width, this.#height);

    context.fillStyle = this.#colors.star;
    for (const { x, y, size } of this.#stars) drawSparkle(context, x, y, size);
    if (this.#snowing) for (const flake of this.#snow) this.#snowflake(flake);

    this.#fireworks.draw(context);
  }

  /** Paper with an ink outline, so that snow stays visible on paper and on solid ink. */
  #snowflake({ x, y, radius }) {
    const context = this.#context;
    context.beginPath();
    context.arc(x, y, radius, 0, FULL_CIRCLE);
    context.lineWidth = 1.5;
    context.strokeStyle = this.#colors.ink;
    context.fillStyle = this.#colors.paper;
    context.fill();
    context.stroke();
  }

  /** Shows a change even if nothing moves: at once with reduced motion, otherwise in the next frame. */
  #refresh() {
    if (this.#reducedMotion) this.#drawStill();
    else this.#isOutdated = true;
  }

  #drawStill() {
    this.#draw();
    if (this.#celebrating) this.#fireworks.drawStill(this.#context);
  }
}
