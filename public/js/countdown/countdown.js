import { secondsUntil } from './time.js';

export const Phase = Object.freeze({
  IDLE: 'idle',
  COUNTING: 'counting',
  FINAL: 'final',
  CELEBRATING: 'celebrating',
});

const POLL_INTERVAL_MS = 100;

/**
 * State machine: idle -> counting -> final -> celebrating -> idle (via stop).
 *
 * It always derives the remaining time from the wall clock instead of counting ticks,
 * so throttled background tabs and sleeping phones cannot make it drift.
 */
export class Countdown {
  #onChange;
  #finalSeconds;
  #now;
  #timer = null;
  #targetMs = null;
  #lastKey = null;

  /**
   * @param {object} options
   * @param {(state: {phase: string, remaining: number, targetMs: number|null}) => void} options.onChange
   *   Called once per visible second while counting and once per later phase change.
   * @param {number} options.finalSeconds
   * @param {() => number} [options.now] Injectable clock for tests.
   */
  constructor({ onChange, finalSeconds, now = Date.now }) {
    this.#onChange = onChange;
    this.#finalSeconds = finalSeconds;
    this.#now = now;
  }

  start(targetMs) {
    this.#clear();
    this.#targetMs = targetMs;
    this.#timer = setInterval(() => this.update(), POLL_INTERVAL_MS);
    this.update();
  }

  stop() {
    this.#clear();
    this.#onChange({ phase: Phase.IDLE, remaining: 0, targetMs: null });
  }

  /** Re-evaluates the clock. The timer calls it; tests may call it directly. */
  update() {
    if (this.#targetMs === null) return;
    const remaining = secondsUntil(this.#targetMs, this.#now());
    const phase = this.#phaseFor(remaining);
    const key = phase === Phase.CELEBRATING ? phase : remaining;
    if (key === this.#lastKey) return;
    this.#lastKey = key;
    if (phase === Phase.CELEBRATING) this.#stopTimer();
    this.#onChange({ phase, remaining, targetMs: this.#targetMs });
  }

  #phaseFor(remaining) {
    if (remaining <= 0) return Phase.CELEBRATING;
    return remaining <= this.#finalSeconds ? Phase.FINAL : Phase.COUNTING;
  }

  #stopTimer() {
    clearInterval(this.#timer);
    this.#timer = null;
  }

  #clear() {
    this.#stopTimer();
    this.#targetMs = null;
    this.#lastKey = null;
  }
}
