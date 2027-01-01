/**
 * Stand-ins for browser features that a test machine lacks or cannot observe.
 * Each `install…` function runs inside the page before its scripts, so it cannot use anything from this file.
 */

/** Records what would be heard, in `window.fakeAudio`. */
export const installFakeAudio = (page) =>
  page.addInitScript(() => {
    const audio = { tones: [], fireworks: 0, sides: [], output: null };
    window.fakeAudio = audio;

    class FakeNode {
      connect(target) {
        return target;
      }
      start() {}
      stop() {}
    }
    window.BiquadFilterNode = FakeNode;
    window.DynamicsCompressorNode = FakeNode;
    window.StereoPannerNode = class extends FakeNode {
      constructor(_context, { pan }) {
        super();
        audio.sides.push(pan);
      }
    };
    window.AudioBufferSourceNode = class extends FakeNode {
      start() {
        audio.fireworks += 1;
      }
    };
    window.GainNode = class extends FakeNode {
      gain = { value: 1, setValueAtTime() {}, exponentialRampToValueAtTime() {} };
    };
    window.OscillatorNode = class extends FakeNode {
      frequency = { setValueAtTime() {}, exponentialRampToValueAtTime() {} };
      constructor(_context, { frequency }) {
        super();
        this.tone = { frequency, startAt: null, silenced: false };
        audio.tones.push(this.tone);
      }
      start(at) {
        this.tone.startAt = at;
      }
      stop(at) {
        // Every tone gets an end time in advance; only a stop without one cuts it off.
        if (at === undefined) this.tone.silenced = true;
      }
    };
    window.AudioContext = class {
      state = 'suspended';
      currentTime = 0;
      sampleRate = 100;
      destination = new FakeNode();
      createGain() {
        audio.output = new GainNode();
        return audio.output;
      }
      createBuffer(_channels, length) {
        return { getChannelData: () => new Float32Array(length) };
      }
      async resume() {
        this.state = 'running';
      }
    };
  });

/**
 * Letters that the fonts of the site lack come from the system. Linux and some phones use wide fonts for them;
 * with one of those, a text that is too long shows up on every machine.
 */
export const useWideSystemFonts = (page) =>
  page.route('**/css/style.css', async (route) => {
    const response = await route.fetch();
    const styles = await response.text();
    const wideStyles = styles.replaceAll(/(system-ui|Impact), sans-serif/g, "Verdana, 'DejaVu Sans', sans-serif");
    if (wideStyles === styles) throw new Error('style.css names its system fonts differently now');
    await route.fulfill({ response, body: wideStyles });
  });

/** Counts the screen locks held, and lets a test hide the page like switching to another app does. */
export const installFakeScreen = (page, { refuses = false } = {}) =>
  page.addInitScript((isRefused) => {
    const held = new Set();
    let isHidden = false;
    window.fakeScreen = {
      locksHeld: () => held.size,
      setHidden(value) {
        isHidden = value;
        if (isHidden) for (const lock of held) lock.release(); // Real browsers do this too.
        document.dispatchEvent(new Event('visibilitychange'));
      },
    };
    Object.defineProperty(document, 'hidden', { get: () => isHidden });
    const request = async () => {
      if (isRefused) throw new DOMException('Battery saver', 'NotAllowedError');
      const lock = {
        released: false,
        async release() {
          lock.released = true;
          held.delete(lock);
        },
      };
      held.add(lock);
      return lock;
    };
    Object.defineProperty(navigator, 'wakeLock', { value: { request } });
  }, refuses);

/** A browser without a share sheet. `copiedText()` returns what was copied. */
export async function offerOnlyCopying(page) {
  await page.addInitScript(() => {
    const clipboard = { writeText: async (text) => (window.copiedText = text) };
    Object.defineProperty(navigator, 'share', { value: undefined, configurable: true });
    Object.defineProperty(navigator, 'clipboard', { value: clipboard, configurable: true });
  });
  return { copiedText: () => page.evaluate(() => window.copiedText) };
}

/** A share sheet that the visitor uses or, with `isClosed`, closes again. */
export async function offerShareSheet(page, { isClosed = false } = {}) {
  await offerOnlyCopying(page);
  await page.addInitScript((isClosed) => {
    const share = async (data) => {
      window.sharedUrl = data.url;
      if (isClosed) throw new DOMException('closed', 'AbortError');
    };
    Object.defineProperty(navigator, 'share', { value: share, configurable: true });
  }, isClosed);
  return { sharedUrl: () => page.evaluate(() => window.sharedUrl) };
}
