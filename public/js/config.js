/** Everything you are likely to want to tweak lives here. */
export const config = Object.freeze({
  /** Buttons in the setup dialog, in minutes. */
  presetMinutes: [1, 5, 10, 15, 30, 60],
  rehearsalSeconds: 15,
  /** Suggested start time; once it has passed, the next half hour. */
  suggestedStartTime: '19:00',
  /** From this many seconds on, the giant numbers replace the clock. */
  finalSeconds: 10,
  /** Higher beep for the last few seconds. */
  urgentSeconds: 3,
  /** After a reload or through a link, a celebration that began less than this long ago resumes. */
  resumeWindowMs: 5 * 60_000,
  /** Bells are skipped if the page only notices midnight later than this. */
  bellsMaxDelaySeconds: 5,
  bellStrokes: 12,
  /** How long the reset button waits for its confirming second tap. */
  resetConfirmMs: 3000,
  /** How long the share button says that the link was copied. */
  linkCopiedMs: 3000,
  /**
   * While the clock runs, this many taps or key presses start the game. The hint appears with the third;
   * after a longer pause between two of them, counting starts again.
   */
  gameStart: Object.freeze({ presses: 5, hintFromPress: 3, maxPauseMs: 1500 }),
  /** How often the page tries again to load the visitor's language if that failed at the start. */
  languageRetryMs: 30_000,
  volume: 0.6,
  storageKey: 'silvester-countdown:target',
  languageStorageKey: 'silvester-countdown:language',
  designStorageKey: 'silvester-countdown:design',
  sessionStorageKey: 'silvester-countdown:session',
});
