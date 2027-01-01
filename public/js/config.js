/** Everything you are likely to want to tweak lives here. */
export const config = Object.freeze({
  /** Buttons in the setup dialog, in minutes. */
  presetMinutes: [1, 5, 10, 15, 30, 60],
  rehearsalSeconds: 15,
  /** From this many seconds on, the giant numbers replace the clock. */
  finalSeconds: 10,
  /** Higher beep for the last few seconds. */
  urgentSeconds: 3,
  /** After a reload, a celebration that began less than this long ago resumes. */
  resumeWindowMs: 5 * 60_000,
  /** Bells are skipped if the page only notices midnight later than this. */
  bellsMaxDelaySeconds: 5,
  bellStrokes: 12,
  /** How long the reset button waits for its confirming second tap. */
  resetConfirmMs: 3000,
  volume: 0.6,
  storageKey: 'silvester-countdown:target',
  languageStorageKey: 'silvester-countdown:language',
  designStorageKey: 'silvester-countdown:design',
});
