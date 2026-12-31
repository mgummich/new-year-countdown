import { Phase } from './countdown.js';
import { describeTimeLeft } from './i18n.js';
import { formatClock, pretendSecondOfDay, yearToCelebrate } from './time.js';

const byId = (id) => document.getElementById(id);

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

  constructor({ translate, config }) {
    this.#translate = translate;
    this.#config = config;
    this.#translatePage();
    this.#renderPresets();
  }

  /**
   * @param {object} handlers
   * @param {(seconds: number) => void} handlers.onStartIn
   * @param {(time: string) => void} handlers.onStartAt receives "HH:MM"
   * @param {() => void} handlers.onReset
   * @param {() => boolean} handlers.onToggleSound returns the new state
   */
  bind({ onStartIn, onStartAt, onReset, onToggleSound }) {
    byId('presets').addEventListener('click', (event) => {
      const button = event.target.closest('button');
      if (button) onStartIn(Number(button.dataset.minutes) * 60);
    });
    byId('rehearsal').addEventListener('click', () => onStartIn(this.#config.rehearsalSeconds));
    byId('setup-form').addEventListener('submit', (event) => {
      event.preventDefault();
      onStartAt(byId('start-time').value);
    });
    this.#resetButton.addEventListener('click', () => this.#handleResetClick(onReset));
    this.#soundButton.addEventListener('click', () => {
      const enabled = onToggleSound();
      this.#soundButton.textContent = this.#translate(enabled ? 'soundOn' : 'soundOff');
      this.#soundButton.setAttribute('aria-pressed', String(enabled));
    });
  }

  render({ phase, remaining, targetMs }) {
    for (const [name, panel] of Object.entries(this.#panels)) panel.hidden = name !== phase;
    this.#resetButton.hidden = phase === Phase.IDLE;
    if (phase === Phase.IDLE) this.#disarmReset();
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
    byId('time-left').textContent = describeTimeLeft(remaining, this.#translate);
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

  #translatePage() {
    document.title = this.#translate('title');
    const params = { seconds: this.#config.rehearsalSeconds };
    for (const element of document.querySelectorAll('[data-i18n]')) {
      element.textContent = this.#translate(element.dataset.i18n, params);
    }
  }

  #renderPresets() {
    const buttons = this.#config.presetMinutes.map((minutes) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.dataset.minutes = minutes;
      button.textContent = this.#translate('presetMinutes', { minutes });
      return button;
    });
    byId('presets').replaceChildren(...buttons);
  }
}
