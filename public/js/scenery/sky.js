const STAR_COUNT = 24;
const SNOWFLAKE_COUNT = 45;
const SPARKS_PER_BURST = 60;
/** Upper bound that keeps old phones smooth when children tap a lot. */
const MAX_SPARKS = 900;
const MAX_PIXEL_RATIO = 2;
const MAX_FRAME_S = 0.05;
const DRAG = 1.6;
const GRAVITY = 70;
const FULL_CIRCLE = Math.PI * 2;

const randomBetween = (min, max) => min + Math.random() * (max - min);
const randomItem = (items) => items[Math.floor(Math.random() * items.length)];

/** Draws stars, snow and fireworks. With reduced motion it shows a still picture instead. */
export class Sky {
  #canvas;
  #context;
  #reducedMotion;
  #onBurst;
  #colors = { paper: '#fff', ink: '#000', star: '#000', sparks: ['#000'] };
  #width = 0;
  #height = 0;
  #stars = [];
  #snow = [];
  #rockets = [];
  #sparks = [];
  #celebrating = false;
  #snowing = true;
  #nextLaunchAt = 0;
  #previousFrameAt = 0;

  constructor(canvas, { reducedMotion = false, onBurst = () => {} } = {}) {
    this.#canvas = canvas;
    this.#context = canvas.getContext('2d');
    this.#reducedMotion = reducedMotion;
    this.#onBurst = onBurst;
  }

  start() {
    this.#resize();
    addEventListener('resize', () => this.#resize());
    if (!this.#reducedMotion) requestAnimationFrame((time) => this.#frame(time));
  }

  setCelebrating(celebrating) {
    this.#celebrating = celebrating;
    this.#rockets = [];
    this.#sparks = [];
    if (this.#reducedMotion) this.#drawStill();
  }

  /** @param {{paper: string, ink: string, star: string, sparks: string[]}} colors */
  setColors(colors) {
    this.#colors = colors;
    if (this.#reducedMotion) this.#drawStill();
  }

  setSnowing(snowing) {
    this.#snowing = snowing;
    if (this.#reducedMotion) this.#drawStill();
  }

  /** Sends a rocket straight up from the ground; it bursts at (x, y). */
  launchRocket(x, y) {
    if (!this.#reducedMotion) this.#rockets.push({ x, y: this.#height, burstY: y });
  }

  #resize() {
    const ratio = Math.min(devicePixelRatio || 1, MAX_PIXEL_RATIO);
    const scaleX = innerWidth / this.#width;
    const scaleY = innerHeight / this.#height;
    const hadSize = this.#width > 0 && this.#height > 0;
    this.#width = innerWidth;
    this.#height = innerHeight;
    this.#canvas.width = this.#width * ratio;
    this.#canvas.height = this.#height * ratio;
    this.#context.setTransform(ratio, 0, 0, ratio, 0, 0);

    if (hadSize) {
      for (const item of [...this.#stars, ...this.#snow]) {
        item.x *= scaleX;
        item.y *= scaleY;
      }
    } else this.#scatter();
    if (this.#reducedMotion) this.#drawStill();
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
    if (this.#celebrating && time > this.#nextLaunchAt) {
      this.launchRocket(
        randomBetween(this.#width * 0.08, this.#width * 0.92),
        randomBetween(this.#height * 0.08, this.#height * 0.5),
      );
      this.#nextLaunchAt = time + randomBetween(450, 1150);
    }
    this.#move(elapsed);
    this.#draw();
    requestAnimationFrame((next) => this.#frame(next));
  }

  #move(elapsed) {
    for (const flake of this.#snow) {
      flake.y += elapsed * (14 + flake.radius * 12);
      flake.x += Math.sin(flake.y / 40) * 18 * elapsed;
      if (flake.y > this.#height) {
        flake.y = -5;
        flake.x = randomBetween(0, this.#width);
      }
    }

    for (const rocket of this.#rockets) rocket.y -= elapsed * this.#height * 0.65;
    const arrived = this.#rockets.filter((rocket) => rocket.y <= rocket.burstY);
    this.#rockets = this.#rockets.filter((rocket) => rocket.y > rocket.burstY);
    for (const rocket of arrived) this.#burst(rocket.x, rocket.y);

    const slowdown = 1 - DRAG * elapsed;
    for (const spark of this.#sparks) {
      spark.vx *= slowdown;
      spark.vy = spark.vy * slowdown + GRAVITY * elapsed;
      spark.x += spark.vx * elapsed;
      spark.y += spark.vy * elapsed;
      spark.life -= elapsed * 0.55;
    }
    this.#sparks = this.#sparks.filter((spark) => spark.life > 0);
  }

  #burst(x, y) {
    this.#onBurst();
    if (this.#sparks.length + SPARKS_PER_BURST > MAX_SPARKS) return;
    const speed = Math.min(this.#width, this.#height) * randomBetween(0.2, 0.4);
    const outerColor = randomItem(this.#colors.sparks);
    const innerColor = randomItem(this.#colors.sparks);
    for (let i = 0; i < SPARKS_PER_BURST; i++) {
      const angle = (i / SPARKS_PER_BURST) * FULL_CIRCLE;
      const isOuter = i % 2 === 0;
      const sparkSpeed = speed * (isOuter ? 1 : randomBetween(0.55, 0.75));
      this.#sparks.push({
        x,
        y,
        vx: Math.cos(angle) * sparkSpeed,
        vy: Math.sin(angle) * sparkSpeed,
        life: 1,
        color: isOuter ? outerColor : innerColor,
      });
    }
  }

  #draw() {
    const context = this.#context;
    context.clearRect(0, 0, this.#width, this.#height);

    context.fillStyle = this.#colors.star;
    for (const star of this.#stars) this.#sparkle(star);
    if (this.#snowing) for (const flake of this.#snow) this.#snowflake(flake);

    context.fillStyle = this.#colors.ink;
    for (const rocket of this.#rockets) context.fillRect(rocket.x - 2, rocket.y, 4, 16);

    context.lineWidth = 4;
    for (const spark of this.#sparks) {
      // Fades late: pale ink is hard to see on paper.
      context.globalAlpha = Math.sqrt(spark.life);
      this.#line(spark.color, spark.x, spark.y, spark.x - spark.vx * 0.06, spark.y - spark.vy * 0.06);
    }
    context.globalAlpha = 1;
  }

  /** Star with four points. */
  #sparkle({ x, y, size }) {
    const context = this.#context;
    context.beginPath();
    context.moveTo(x, y - size);
    context.quadraticCurveTo(x, y, x + size, y);
    context.quadraticCurveTo(x, y, x, y + size);
    context.quadraticCurveTo(x, y, x - size, y);
    context.quadraticCurveTo(x, y, x, y - size);
    context.fill();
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

  #drawStill() {
    this.#draw();
    if (!this.#celebrating) return;
    this.#context.lineWidth = 3;
    const { sparks } = this.#colors;
    [...sparks, ...sparks].forEach((color, index, bursts) => {
      const x = ((index + 0.5) / bursts.length) * this.#width;
      const y = this.#height * randomBetween(0.12, 0.42);
      for (let ray = 0; ray < 16; ray++) {
        const dx = Math.cos((ray / 16) * FULL_CIRCLE);
        const dy = Math.sin((ray / 16) * FULL_CIRCLE);
        this.#line(color, x + dx * 14, y + dy * 14, x + dx * 46, y + dy * 46);
      }
    });
  }

  #line(color, fromX, fromY, toX, toY) {
    this.#context.strokeStyle = color;
    this.#context.beginPath();
    this.#context.moveTo(fromX, fromY);
    this.#context.lineTo(toX, toY);
    this.#context.stroke();
  }
}
