/** Recognises the signal to start the game: several taps or key presses in quick succession. No DOM. */
export class StartSignal {
  #presses;
  #maxPauseMs;
  #count = 0;
  #previousAt = -Infinity;

  /**
   * @param {object} options
   * @param {number} options.presses how many it takes
   * @param {number} options.maxPauseMs after a longer pause, counting starts again
   */
  constructor({ presses, maxPauseMs }) {
    this.#presses = presses;
    this.#maxPauseMs = maxPauseMs;
  }

  /**
   * @param {number} now in milliseconds
   * @returns {number} how many presses are still missing; 0 starts the game, and the next one counts as the first
   */
  press(now) {
    if (now - this.#previousAt > this.#maxPauseMs) this.#count = 0;
    this.#previousAt = now;
    this.#count = (this.#count + 1) % this.#presses;
    return this.#count === 0 ? 0 : this.#presses - this.#count;
  }
}
