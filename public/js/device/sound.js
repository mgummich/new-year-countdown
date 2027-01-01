import { ANIMAL_VOICES } from './animal-voices.js';
import { FIREWORK_SOUNDS } from './firework-sounds.js';

/** Less than 1, so that headphones never leave one ear in silence. */
const STEREO_WIDTH = 0.7;
const BELL_INTERVAL_S = 1.6;
const BELL_DECAY_S = 2.6;
/** Slightly inharmonic partials make a sine stack sound like a bell. */
const BELL_PARTIALS_HZ = [196, 392, 470, 588];
/** Pentatonic: any two notes sound good together, whatever children tap. */
const TAP_NOTES_HZ = [262, 294, 330, 392, 440, 523, 587, 659, 784, 880, 1047];
const GIGGLE_HZ = [784, 988, 831, 1047, 880, 1175];
const GIGGLE_INTERVAL_S = 0.09;
/** Between two recordings made in advance, so that the page stays responsive on slow devices. */
const RECORDING_INTERVAL_MS = 300;

/** All sounds are synthesised with Web Audio, so there are no audio files to ship or license. */
export class SoundEngine {
  #context = null;
  #output = null;
  #ringing = new Set();
  /** Recordings of the fireworks, made in advance or, if midnight comes first, when needed. */
  #recordings = new Map();
  #volume;
  #enabled = true;

  constructor({ volume }) {
    this.#volume = volume;
  }

  /** Browsers only allow audio after a user gesture: call this from click handlers. */
  unlock() {
    if (!globalThis.AudioContext) return;
    if (!this.#context) {
      this.#context = new AudioContext();
      this.#output = this.#context.createGain();
      // Volleys add up: the compressor keeps them from distorting.
      this.#output.connect(new DynamicsCompressorNode(this.#context)).connect(this.#context.destination);
      this.#applyVolume();
      this.#recordFireworks();
    }
    this.#context.resume().catch(() => {});
  }

  toggle() {
    this.#enabled = !this.#enabled;
    this.#applyVolume();
    return this.#enabled;
  }

  beep({ urgent }) {
    if (!this.#isRunning()) return;
    this.#playTone(urgent ? 880 : 587, this.#context.currentTime, 0.35, 0.4);
  }

  ringBells(strokes) {
    if (!this.#isRunning()) return;
    for (let stroke = 0; stroke < strokes; stroke++) {
      const startAt = this.#context.currentTime + stroke * BELL_INTERVAL_S;
      BELL_PARTIALS_HZ.forEach((frequency, index) => {
        const oscillator = this.#playTone(frequency, startAt, BELL_DECAY_S, 0.28 / (index + 1));
        this.#ringing.add(oscillator);
        oscillator.onended = () => this.#ringing.delete(oscillator);
      });
    }
  }

  stopBells() {
    for (const oscillator of this.#ringing) oscillator.stop();
    this.#ringing.clear();
  }

  /**
   * @param {number} height from 0 at the bottom of the page to 1 at the top; higher sounds higher
   * @param {object} [position]
   * @param {number} [position.side] from -1 on the left to 1 on the right
   */
  playNote(height, { side = 0 } = {}) {
    if (!this.#isRunning()) return;
    const index = Math.min(Math.max(Math.floor(height * TAP_NOTES_HZ.length), 0), TAP_NOTES_HZ.length - 1);
    this.#playTone(TAP_NOTES_HZ[index], this.#context.currentTime, 0.7, 0.25, { output: this.#outputAt(side) });
  }

  giggle() {
    if (!this.#isRunning()) return;
    GIGGLE_HZ.forEach((frequency, index) => {
      this.#playTone(frequency, this.#context.currentTime + index * GIGGLE_INTERVAL_S, 0.12, 0.2);
    });
  }

  /**
   * @param {string} name one of ANIMAL_VOICES
   * @param {object} [position]
   * @param {number} [position.side] from -1 on the left to 1 on the right
   */
  playVoice(name, { side = 0 } = {}) {
    if (!this.#isRunning()) return;
    const { wave, loudness, calls } = ANIMAL_VOICES[name];
    const output = this.#outputAt(side);
    let startAt = this.#context.currentTime;
    for (const [from, to, seconds] of calls) {
      const { frequency } = this.#playTone(from, startAt, seconds, loudness, { type: wave, output });
      frequency.setValueAtTime(from, startAt); // The glide starts from here, not from now.
      frequency.exponentialRampToValueAtTime(to, startAt + seconds);
      startAt += seconds;
    }
  }

  /**
   * @param {string} name one of FIREWORK_SOUNDS
   * @param {object} [position]
   * @param {number} [position.side] from -1 on the left to 1 on the right
   */
  playFirework(name, { side = 0 } = {}) {
    if (!this.#isRunning()) return;
    const context = this.#context;
    const source = new AudioBufferSourceNode(context, {
      buffer: this.#recordingOf(name),
      // Slightly higher or lower each time, so that no two sound the same.
      playbackRate: 0.85 + Math.random() * 0.3,
    });
    const { loudness, lowPassHz } = FIREWORK_SOUNDS[name];
    const gain = new GainNode(context, { gain: loudness });
    if (lowPassHz) {
      const [min, max] = lowPassHz;
      const frequency = min + Math.random() * (max - min);
      source.connect(new BiquadFilterNode(context, { type: 'lowpass', frequency })).connect(gain);
    } else source.connect(gain);
    gain.connect(this.#outputAt(side));
    source.start();
  }

  /** Where to connect a sound that comes from one side. */
  #outputAt(side) {
    // A window that became smaller can leave a burst outside.
    const pan = Math.min(Math.max(side, -1), 1) * STEREO_WIDTH;
    const panner = new StereoPannerNode(this.#context, { pan });
    panner.connect(this.#output);
    return panner;
  }

  /** Calculating them takes slow devices a moment, which would make the first fireworks stutter. */
  #recordFireworks() {
    Object.keys(FIREWORK_SOUNDS).forEach((name, index) => {
      setTimeout(() => this.#recordingOf(name), (index + 1) * RECORDING_INTERVAL_MS);
    });
  }

  #recordingOf(name) {
    if (!this.#recordings.has(name)) {
      const { sampleRate } = this.#context;
      const samples = FIREWORK_SOUNDS[name].samples(sampleRate);
      const buffer = this.#context.createBuffer(1, samples.length, sampleRate);
      buffer.getChannelData(0).set(samples);
      this.#recordings.set(name, buffer);
    }
    return this.#recordings.get(name);
  }

  #isRunning() {
    return this.#context?.state === 'running';
  }

  #applyVolume() {
    if (this.#output) this.#output.gain.value = this.#enabled ? this.#volume : 0;
  }

  #playTone(frequency, startAt, duration, volume, { type = 'sine', output = this.#output } = {}) {
    const oscillator = new OscillatorNode(this.#context, { type, frequency });
    const gain = new GainNode(this.#context, { gain: 0 });
    gain.gain.setValueAtTime(volume, startAt);
    gain.gain.exponentialRampToValueAtTime(0.001, startAt + duration);
    oscillator.connect(gain).connect(output);
    oscillator.start(startAt);
    oscillator.stop(startAt + duration);
    return oscillator;
  }
}
