/**
 * The sounds of the fireworks as recipes, without Web Audio. Bursts name the one they make.
 *
 * - `samples()` calculates a recording that is `seconds` long, with values from -1 to 1
 * - `loudness`: balances the sounds; high ones carry further than deep ones
 * - `lowPassHz`: muffles the recording; a new value between these two each time
 */
const FULL_CIRCLE = Math.PI * 2;

const noise = () => Math.random() * 2 - 1;
/** 1 at the start, 0 at the end; a higher power fades sooner. */
const fade = (time, seconds, power) => Math.max(1 - time / seconds, 0) ** power;
const tone = (hertz, time) => Math.sin(FULL_CIRCLE * hertz * time);
/** The soft bang below the melodic sounds. */
const thump = (time) => 0.45 * tone(70, time) * fade(time, 0.35, 2);

const record = (seconds, sampleAt) => (sampleRate) =>
  new Float32Array(Math.floor(seconds * sampleRate)).map((_, index) => sampleAt(index / sampleRate));

const CHIME_NOTES_HZ = [1047, 1319, 1568, 2093];
const CHIME_INTERVAL_S = 0.09;

export const FIREWORK_SOUNDS = {
  bang: {
    seconds: 0.7,
    loudness: 1,
    lowPassHz: [300, 1000],
    samples: record(0.7, (time) => noise() * fade(time, 0.7, 4)),
  },
  /** Deep, with a long echo. */
  boom: {
    seconds: 1.8,
    loudness: 1.2,
    lowPassHz: [220, 420],
    samples: record(1.8, (time) => noise() * (0.75 * fade(time, 1.8, 7) + 0.25 * fade(time, 1.8, 2))),
  },
  /** Four rising notes, like a music box. */
  chime: {
    seconds: 1.3,
    loudness: 0.3,
    samples: record(1.3, (time) =>
      CHIME_NOTES_HZ.reduce((sum, hertz, index) => {
        const age = time - index * CHIME_INTERVAL_S;
        return age < 0 ? sum : sum + 0.14 * tone(hertz, age) * fade(age, 0.9, 3);
      }, thump(time)),
    ),
  },
  /** A whistle that winds upwards. */
  swirl: {
    seconds: 1,
    loudness: 0.25,
    samples: record(1, (time) => {
      const wobble = 6 * Math.sin(FULL_CIRCLE * 7 * time);
      const whistle = Math.sin(FULL_CIRCLE * (500 * time + 350 * time ** 2) + wobble);
      return thump(time) + 0.2 * whistle * Math.min(time / 0.05, 1) * fade(time, 1, 1.5);
    }),
  },
  /** Many tiny pops. */
  crackle: {
    seconds: 1.2,
    loudness: 0.4,
    samples: (sampleRate) => {
      const pops = Array.from({ length: 45 }, () => ({
        at: Math.random() ** 1.5 * 1.1,
        loudness: 0.4 + Math.random() * 0.6,
      }));
      const samples = new Float32Array(Math.floor(1.2 * sampleRate));
      for (const { at, loudness } of pops) {
        const start = Math.floor(at * sampleRate);
        const length = Math.floor(0.008 * sampleRate);
        for (let index = 0; index < length; index++) {
          samples[start + index] = noise() * loudness * fade(index, length, 2) * fade(at, 1.2, 0.7);
        }
      }
      return samples;
    },
  },
};
