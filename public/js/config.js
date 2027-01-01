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
  /**
   * How hard the game is; index.html lists the same levels. Lengths are units of the page's SVG: an animal is
   * up to 110 wide and 84 high. tests/game-run.test.js checks that every obstacle can still be jumped over.
   *
   * - `startSpeed`, `maxSpeed`: units per second; `acceleration`: how much faster each second
   * - `jumpSpeed`, `gravity`: together they decide how high and how long a jump is
   * - `minGapSeconds`, `extraGapSeconds`: between two obstacles at least the first, plus a random part of the second
   */
  gameLevels: Object.freeze({
    /** For small children. Too slow for the rockets and double gifts, and slow jumps forgive a tap at the wrong time. */
    easy: {
      startSpeed: 220,
      maxSpeed: 330,
      acceleration: 2,
      jumpSpeed: 560,
      gravity: 1250,
      minGapSeconds: 1.6,
      extraGapSeconds: 1.4,
    },
    normal: {
      startSpeed: 300,
      maxSpeed: 520,
      acceleration: 4,
      jumpSpeed: 694,
      gravity: 1929,
      minGapSeconds: 1.1,
      extraGapSeconds: 1.2,
    },
  }),
  /** How often the page tries again to load the visitor's language if that failed at the start. */
  languageRetryMs: 30_000,
  volume: 0.6,
  storageKey: 'silvester-countdown:target',
  languageStorageKey: 'silvester-countdown:language',
  designStorageKey: 'silvester-countdown:design',
  sessionStorageKey: 'silvester-countdown:session',
  gameAnimalStorageKey: 'silvester-countdown:game-animal',
  gameLevelStorageKey: 'silvester-countdown:game-level',
});
