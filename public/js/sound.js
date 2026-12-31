const BELL_INTERVAL_S = 1.6;
const BELL_DECAY_S = 2.6;
/** Slightly inharmonic partials make a sine stack sound like a bell. */
const BELL_PARTIALS_HZ = [196, 392, 470, 588];

/** All sounds are synthesised with Web Audio, so there are no audio files to ship or license. */
export class SoundEngine {
  #context = null;
  #output = null;
  #ringing = [];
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
      this.#output.connect(this.#context.destination);
      this.#applyVolume();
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
        this.#ringing.push(this.#playTone(frequency, startAt, BELL_DECAY_S, 0.28 / (index + 1)));
      });
    }
  }

  stopBells() {
    for (const oscillator of this.#ringing) oscillator.stop();
    this.#ringing = [];
  }

  /** Firework bang: decaying noise through a low-pass filter. */
  bang() {
    if (!this.#isRunning()) return;
    const context = this.#context;
    const length = Math.floor(context.sampleRate * 0.7);
    const buffer = context.createBuffer(1, length, context.sampleRate);
    const samples = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) samples[i] = (Math.random() * 2 - 1) * (1 - i / length) ** 4;

    const source = new AudioBufferSourceNode(context, { buffer });
    const filter = new BiquadFilterNode(context, { type: 'lowpass', frequency: 300 + Math.random() * 700 });
    const gain = new GainNode(context, { gain: 0.5 });
    source.connect(filter).connect(gain).connect(this.#output);
    source.start();
  }

  #isRunning() {
    return this.#context?.state === 'running';
  }

  #applyVolume() {
    if (this.#output) this.#output.gain.value = this.#enabled ? this.#volume : 0;
  }

  #playTone(frequency, startAt, duration, volume) {
    const oscillator = new OscillatorNode(this.#context, { frequency });
    const gain = new GainNode(this.#context, { gain: 0 });
    gain.gain.setValueAtTime(volume, startAt);
    gain.gain.exponentialRampToValueAtTime(0.001, startAt + duration);
    oscillator.connect(gain).connect(this.#output);
    oscillator.start(startAt);
    oscillator.stop(startAt + duration);
    return oscillator;
  }
}
