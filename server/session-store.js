/** The countdowns of live sessions and who listens to them. In memory only: nothing about a party outlives it. */
export class SessionStore {
  /** By id, the one updated longest ago first. */
  #countdowns = new Map();
  #listeners = new Map();
  #listenerCount = 0;
  #maxSessions;
  #maxListeners;

  constructor({ maxSessions, maxListeners }) {
    this.#maxSessions = maxSessions;
    this.#maxListeners = maxListeners;
  }

  update(id, countdown) {
    this.#countdowns.delete(id); // Otherwise it would keep its old place in the order.
    this.#countdowns.set(id, countdown);
    if (this.#countdowns.size > this.#maxSessions) this.#countdowns.delete(this.#countdowns.keys().next().value);
    for (const listener of this.#listeners.get(id) ?? []) listener(countdown);
  }

  /**
   * Reports the current countdown, if there is one, and every later one. An unknown session is no error:
   * after a restart of the server, guests may be back before the host.
   * @returns {(() => void)|null} ends it; null if there are too many listeners
   */
  listen(id, listener) {
    if (this.#listenerCount >= this.#maxListeners) return null;
    this.#listenerCount += 1;
    if (!this.#listeners.has(id)) this.#listeners.set(id, new Set());
    const listeners = this.#listeners.get(id);
    listeners.add(listener);
    if (this.#countdowns.has(id)) listener(this.#countdowns.get(id));
    return () => {
      if (!listeners.delete(listener)) return;
      this.#listenerCount -= 1;
      if (listeners.size === 0) this.#listeners.delete(id);
    };
  }
}
