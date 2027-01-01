import { Phase } from '../countdown/countdown.js';
import { formatClock, pretendSecondOfDay, yearToCelebrate } from '../countdown/time.js';
import { createTranslator, describeTimeLeft, textDirection } from './i18n.js';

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
  #remaining = null;

  /**
   * @param {object} options
   * @param {string} options.language
   * @param {object} options.config
   * @param {string[]} options.languages fills the language picker
   * @param {string[]} options.timeZones fills the city picker
   * @param {string} options.suggestedTimeZone preselected city
   */
  constructor({ language, config, languages, timeZones, suggestedTimeZone }) {
    this.#config = config;
    this.#renderPresets();
    this.#renderLanguages(languages);
    this.#renderCities(timeZones, suggestedTimeZone);
    this.setLanguage(language);
  }

  /** Translates every element with a `data-i18n` key; its other data attributes fill the placeholders. */
  setLanguage(language) {
    this.#translate = createTranslator(language);
    document.documentElement.lang = language;
    document.documentElement.dir = textDirection(language);
    document.title = this.#translate('title');
    byId('language').value = language;
    for (const element of document.querySelectorAll('[data-i18n]')) {
      element.textContent = this.#translate(element.dataset.i18n, element.dataset);
    }
    if (this.#remaining !== null) this.#renderTimeLeft();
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
   * @param {() => void} handlers.onReset
   * @param {() => boolean} handlers.onToggleSound returns the new state
   */
  bind({ onChooseLanguage, onChooseDesign, onStartIn, onStartAt, onStartCity, onReset, onToggleSound }) {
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
    this.#resetButton.addEventListener('click', () => this.#handleResetClick(onReset));
    this.#soundButton.addEventListener('click', () => {
      const enabled = onToggleSound();
      this.#soundButton.dataset.i18n = enabled ? 'soundOn' : 'soundOff';
      this.#soundButton.textContent = this.#translate(this.#soundButton.dataset.i18n);
      this.#soundButton.setAttribute('aria-pressed', String(enabled));
    });
  }

  /**
   * @param {string|null} timeZone null for a pretend New Year
   * @param {string|null} secondLanguage repeats the greeting at midnight in this language
   */
  setCity(timeZone, secondLanguage) {
    const greeting = byId('second-greeting');
    greeting.hidden = secondLanguage === null;
    greeting.lang = secondLanguage ?? '';
    greeting.textContent = secondLanguage ? createTranslator(secondLanguage)('happyNewYear') : '';
    byId('countdown-title').textContent = timeZone
      ? this.#translate('newYearIn', { city: this.#translate(timeZone) })
      : this.#translate('almostNewYear');
  }

  render({ phase, remaining, targetMs }) {
    for (const [name, panel] of Object.entries(this.#panels)) panel.hidden = name !== phase;
    this.#resetButton.hidden = phase === Phase.IDLE;
    if (phase === Phase.COUNTING) this.#renderClock(remaining);
    if (phase === Phase.FINAL) this.#renderFinalSecond(remaining);
    if (phase === Phase.CELEBRATING) byId('year').textContent = yearToCelebrate(new Date(targetMs));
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
  }

  #renderFinalSecond(remaining) {
    // A new element each second restarts the CSS animation.
    const number = document.createElement('span');
    number.textContent = remaining;
    this.#panels[Phase.FINAL].replaceChildren(number);
  }

  /** Two taps are needed, so that children cannot cancel the countdown by accident. */
  #handleResetClick(onReset) {
    if (this.#resetTimer !== null) {
      this.#disarmReset();
      onReset();
      return;
    }
    this.#resetButton.textContent = this.#translate('resetConfirm');
    this.#resetTimer = setTimeout(() => this.#disarmReset(), this.#config.resetConfirmMs);
  }

  #disarmReset() {
    clearTimeout(this.#resetTimer);
    this.#resetTimer = null;
    this.#resetButton.textContent = this.#translate('reset');
  }

  /** Rendered without text: setLanguage() fills it in. */
  #renderPresets() {
    byId('rehearsal').dataset.seconds = this.#config.rehearsalSeconds;
    const buttons = this.#config.presetMinutes.map((minutes) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.dataset.minutes = minutes;
      button.dataset.i18n = 'presetMinutes';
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

  /** Rendered without text, like the presets. */
  #renderCities(timeZones, suggestedTimeZone) {
    const options = timeZones.map((timeZone) => {
      const isSuggested = timeZone === suggestedTimeZone;
      const option = new Option('', timeZone, isSuggested, isSuggested);
      option.dataset.i18n = timeZone;
      return option;
    });
    byId('city').replaceChildren(...options);
  }
}
