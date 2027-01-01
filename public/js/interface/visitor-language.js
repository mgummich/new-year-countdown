import { FALLBACK_LANGUAGE, loadLanguage } from './i18n.js';

/** Decides which language the page speaks while languages load slowly, late or not at all. */
export class VisitorLanguage {
  #load;
  #current;
  /** What the visitor wants to read, even if the page has to speak the fallback for now. */
  #preferred;
  #isPreferredMissing = false;
  /** Earlier choices may still be loading. */
  #latestChoice = null;

  /**
   * @param {string} preferred
   * @param {(language: string) => Promise<boolean>} load tells whether the language can be used now
   */
  constructor(preferred, load = loadLanguage) {
    this.#preferred = preferred;
    this.#current = preferred;
    this.#load = load;
  }

  get current() {
    return this.#current;
  }

  /** Loads the preferred language, or else the fallback. */
  async start() {
    if (await this.#load(this.#preferred)) return;
    this.#isPreferredMissing = true;
    this.#current = FALLBACK_LANGUAGE;
    await this.#load(FALLBACK_LANGUAGE);
  }

  /**
   * Keeps the current language if the chosen one cannot be loaded.
   * @returns {Promise<boolean>} whether this is still the latest choice
   */
  async choose(language) {
    this.#latestChoice = language;
    const canSpeak = await this.#load(language);
    if (language !== this.#latestChoice) return false;
    if (canSpeak) this.#speak(language);
    return true;
  }

  /**
   * Makes up for a preferred language that could not be loaded at the start, unless another one was chosen since.
   * @returns {Promise<boolean>} whether the language has changed
   */
  async retry() {
    if (!this.#isPreferredMissing || !(await this.#load(this.#preferred))) return false;
    // A choice may have succeeded in the meantime.
    if (!this.#isPreferredMissing) return false;
    this.#speak(this.#preferred);
    return true;
  }

  #speak(language) {
    this.#preferred = language;
    this.#current = language;
    this.#isPreferredMissing = false;
  }
}
