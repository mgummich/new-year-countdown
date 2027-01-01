import { Phase } from '../countdown/countdown.js';
import { formatClock, pretendSecondOfDay, yearToCelebrate } from '../countdown/time.js';
import { createTranslator, describeTimeLeft, formatTimeOfDay, isLoaded, textDirection } from './i18n.js';

/** Scanners need this many light modules around a QR code. */
const QUIET_ZONE = 4;

const byId = (id) => document.getElementById(id);

/** For example "Français": browsers know the names, but write some of them in lower case. */
function nameOfLanguage(language) {
  const name = new Intl.DisplayNames([language], { type: 'language' }).of(language);
  return name.charAt(0).toLocaleUpperCase(language) + name.slice(1);
}

/** Owns the DOM: renders state and reports user intent through handlers. */
export class View {
  #translate;
  #config;
  #panels = {
    [Phase.IDLE]: byId('setup'),
    [Phase.COUNTING]: byId('countdown'),
    [Phase.FINAL]: byId('final-seconds'),
    [Phase.CELEBRATING]: byId('celebration'),
  };
  #resetButton = byId('reset');
  #soundButton = byId('sound');
  #resetTimer = null;
  #shareButton = byId('share');
  #shareTimer = null;
  #gameHintTimer = null;
  #qrDialog = byId('qr-dialog');
  #language;
  #remaining = null;
  #targetMs = null;
  #timeZone = null;

  /**
   * @param {object} options
   * @param {string} options.language
   * @param {object} options.config
   * @param {string[]} options.languages fills the language picker
   * @param {string[]} options.timeZones fills the city picker
   * @param {string} options.suggestedTimeZone preselected city
   * @param {boolean} options.canShare whether to offer links to the countdown
   */
  constructor({ language, config, languages, timeZones, suggestedTimeZone, canShare }) {
    this.#config = config;
    this.#shareButton.hidden = !canShare;
    this.#renderPresets();
    this.#renderLanguages(languages);
    this.#renderCities(timeZones, suggestedTimeZone);
    this.setLanguage(language);
  }

  /** Translates every element with a `data-i18n` key; its other data attributes fill the placeholders. */
  setLanguage(language) {
    this.#language = language;
    this.#translate = createTranslator(language);
    document.documentElement.lang = language;
    document.documentElement.dir = textDirection(language);
    byId('language').value = language;
    if (isLoaded(language)) this.#translatePage(); // Otherwise the English texts of index.html stay.
    if (this.#remaining !== null) this.#renderTimeLeft();
  }

  #translatePage() {
    document.title = this.#translate('title');
    for (const element of document.querySelectorAll('[data-i18n]')) {
      element.textContent = this.#translate(element.dataset.i18n, element.dataset);
    }
  }

  /** As the default value it never replaces a time that the visitor has entered. */
  suggestStartTime(time) {
    byId('start-time').defaultValue = time;
  }

  /** style.css has the colours of each design. */
  setDesign(name, paper) {
    document.documentElement.dataset.design = name;
    document.querySelector('meta[name="theme-color"]').content = paper;
    byId('design').value = name;
  }

  /**
   * @param {object} handlers
   * @param {(language: string) => void} handlers.onChooseLanguage
   * @param {(design: string) => void} handlers.onChooseDesign
   * @param {(seconds: number) => void} handlers.onStartIn
   * @param {(time: string) => void} handlers.onStartAt receives "HH:MM"
   * @param {(timeZone: string) => void} handlers.onStartCity
   * @param {() => Promise<boolean>} handlers.onShare resolves to whether the link was copied
   * @param {() => boolean[][]} handlers.onShowQrCode returns the modules of the code
   * @param {() => void} handlers.onReset
   * @param {() => boolean} handlers.onToggleSound returns the new state
   */
  bind({
    onChooseLanguage,
    onChooseDesign,
    onStartIn,
    onStartAt,
    onStartCity,
    onShare,
    onShowQrCode,
    onReset,
    onToggleSound,
  }) {
    byId('language').addEventListener('change', (event) => onChooseLanguage(event.target.value));
    byId('design').addEventListener('change', (event) => onChooseDesign(event.target.value));
    byId('presets').addEventListener('click', (event) => {
      const button = event.target.closest('button');
      if (button) onStartIn(Number(button.dataset.minutes) * 60);
    });
    byId('rehearsal').addEventListener('click', () => onStartIn(this.#config.rehearsalSeconds));
    byId('setup-form').addEventListener('submit', (event) => {
      event.preventDefault();
      onStartAt(byId('start-time').value);
    });
    byId('start-city').addEventListener('click', () => onStartCity(byId('city').value));
    this.#shareButton.addEventListener('click', async () => {
      if (await onShare()) this.#confirmCopy();
    });
    byId('show-qr-code').addEventListener('click', () => {
      this.#drawQrCode(onShowQrCode());
      this.#qrDialog.showModal();
    });
    this.#resetButton.addEventListener('click', () => this.#handleResetClick(onReset));
    this.#soundButton.addEventListener('click', () => {
      const enabled = onToggleSound();
      this.#label(this.#soundButton, enabled ? 'soundOn' : 'soundOff');
      this.#soundButton.setAttribute('aria-pressed', String(enabled));
    });
  }

  /** @param {string|null} timeZone null for a pretend New Year */
  setCity(timeZone) {
    this.#timeZone = timeZone;
    byId('countdown-title').textContent = timeZone
      ? this.#translate('newYearIn', { city: this.#translate(timeZone) })
      : this.#translate('almostNewYear');
  }

  /** @param {string|null} language repeats the greeting at midnight in this language, which must be loaded */
  setSecondGreeting(language) {
    const greeting = byId('second-greeting');
    greeting.hidden = language === null;
    greeting.lang = language ?? '';
    greeting.textContent = language ? createTranslator(language)('happyNewYear') : '';
  }

  /** @returns {boolean} whether a countdown from a link may replace the running one */
  confirmReplacing() {
    return confirm(this.#translate('replaceCountdown'));
  }

  render({ phase, remaining, targetMs }) {
    for (const [name, panel] of Object.entries(this.#panels)) panel.hidden = name !== phase;
    this.#resetButton.hidden = phase === Phase.IDLE;
    // A first tap was meant for the countdown before; the host of a live session may have started another one.
    if (targetMs !== this.#targetMs) this.#disarmReset();
    // The code would be outdated, or cover the last seconds.
    if (phase !== Phase.COUNTING || targetMs !== this.#targetMs) this.#qrDialog.close();
    this.#targetMs = targetMs;
    if (phase === Phase.COUNTING) this.#renderClock(remaining);
    if (phase === Phase.FINAL) this.#renderFinalSecond(remaining);
    if (phase === Phase.CELEBRATING) byId('year').textContent = yearToCelebrate(targetMs, this.#timeZone);
  }

  /** Disappears when counting starts again. */
  showGameHint(missingPresses) {
    clearTimeout(this.#gameHintTimer);
    byId('game-hint').textContent = this.#translate('gameHint', { count: missingPresses });
    this.#gameHintTimer = setTimeout(() => this.hideGameHint(), this.#config.gameStart.maxPauseMs);
  }

  hideGameHint() {
    clearTimeout(this.#gameHintTimer);
    byId('game-hint').textContent = '';
  }

  #renderClock(remaining) {
    const cells = [...formatClock(pretendSecondOfDay(remaining))].map((character) => {
      const cell = document.createElement('span');
      cell.textContent = character;
      cell.classList.toggle('separator', character === ':');
      return cell;
    });
    byId('clock').replaceChildren(...cells);
    this.#remaining = remaining;
    this.#renderTimeLeft();
  }

  #renderTimeLeft() {
    byId('time-left').textContent = describeTimeLeft(this.#remaining, this.#translate);
    const fireworksAt = byId('fireworks-at');
    // A real New Year can be days away, where a time alone would mislead.
    fireworksAt.hidden = this.#timeZone !== null || this.#targetMs === null;
    if (fireworksAt.hidden) return;
    fireworksAt.textContent = this.#translate('fireworksAt', { time: formatTimeOfDay(this.#targetMs, this.#language) });
  }

  #renderFinalSecond(remaining) {
    // A new element each second restarts the CSS animation.
    const number = document.createElement('span');
    number.textContent = remaining;
    this.#panels[Phase.FINAL].replaceChildren(number);
  }

  #drawQrCode(modules) {
    const path = byId('qr-modules');
    const size = modules.length + 2 * QUIET_ZONE;
    path.ownerSVGElement.setAttribute('viewBox', `${-QUIET_ZONE} ${-QUIET_ZONE} ${size} ${size}`);
    const squares = modules.flatMap((row, y) => row.map((isDark, x) => (isDark ? `M${x} ${y}h1v1h-1Z` : '')));
    path.setAttribute('d', squares.join(''));
  }

  #confirmCopy() {
    clearTimeout(this.#shareTimer);
    this.#label(this.#shareButton, 'linkCopied');
    this.#shareTimer = setTimeout(() => this.#label(this.#shareButton, 'shareLink'), this.#config.linkCopiedMs);
  }

  /** Also keeps the key, so that setLanguage() translates the label. */
  #label(button, key) {
    button.dataset.i18n = key;
    button.textContent = this.#translate(key);
  }

  /** Two taps are needed, so that children cannot cancel the countdown by accident. */
  #handleResetClick(onReset) {
    if (this.#resetTimer !== null) {
      this.#disarmReset();
      onReset();
      return;
    }
    this.#label(this.#resetButton, 'resetConfirm');
    this.#resetTimer = setTimeout(() => this.#disarmReset(), this.#config.resetConfirmMs);
  }

  #disarmReset() {
    clearTimeout(this.#resetTimer);
    this.#resetTimer = null;
    this.#label(this.#resetButton, 'reset');
  }

  /** In English, like index.html: setLanguage() translates it. */
  #renderPresets() {
    byId('rehearsal').dataset.seconds = this.#config.rehearsalSeconds;
    const buttons = this.#config.presetMinutes.map((minutes) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.dataset.minutes = minutes;
      button.dataset.i18n = 'presetMinutes';
      button.textContent = `${minutes} min`;
      return button;
    });
    byId('presets').replaceChildren(...buttons);
  }

  /** Every language by its own name, so that visitors find theirs whatever the page speaks. */
  #renderLanguages(languages) {
    const options = languages.map((language) => {
      const option = new Option(nameOfLanguage(language), language);
      option.lang = language;
      return option;
    });
    options.sort((a, b) => a.text.localeCompare(b.text, 'en'));
    byId('language').replaceChildren(...options);
  }

  /** With the names of the time zones until setLanguage() translates them. */
  #renderCities(timeZones, suggestedTimeZone) {
    const options = timeZones.map((timeZone) => {
      const isSuggested = timeZone === suggestedTimeZone;
      const option = new Option(timeZone, timeZone, isSuggested, isSuggested);
      option.dataset.i18n = timeZone;
      return option;
    });
    byId('city').replaceChildren(...options);
  }
}
