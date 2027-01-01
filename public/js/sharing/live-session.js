/**
 * Live sessions: guests see every change of the host's countdown at once. Only for copies with a session
 * server (server/); everywhere else, and while the server is away, links carry the countdown itself.
 */
const SESSIONS_URL = 'api/sessions/';
const RETRY_DELAY_MS = 5000;
/** Without a limit, one lost connection could hold up every later change for minutes. */
const SEND_TIMEOUT_MS = 10_000;

const toBase64Url = (bytes) =>
  btoa(String.fromCharCode(...bytes))
    .replaceAll('+', '-')
    .replaceAll('/', '_')
    .replaceAll('=', '');

/**
 * The key proves who the host is and never appears in a link. The id is its hash: the server can check
 * that they belong together, but guests cannot calculate the key from the id in their link.
 */
export async function createIdentity(key = toBase64Url(crypto.getRandomValues(new Uint8Array(32)))) {
  const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(key));
  return { key, id: toBase64Url(new Uint8Array(hash)) };
}

/** A device hosts its own session, follows the one of somebody else, or does neither. */
export class LiveSession {
  #isAvailable;
  #store;
  #onChange;
  #identity = null;
  #isHosting = false;
  #followedId = null;
  #events = null;
  #reopenTimer = null;
  /** The latest countdown that the server does not know yet. */
  #unsent = null;
  #isSending = false;

  /**
   * @param {object} options
   * @param {boolean} options.isAvailable whether this copy of the site has a session server
   * @param {{load: () => string|null, save: (key: string|null) => void}} options.store remembers the key of the host
   * @param {(countdown: {targetMs: number|null, timeZone: string|null}) => void} options.onChange
   *   called for guests; `targetMs` is null after the host has reset the countdown
   */
  constructor({ isAvailable, store, onChange }) {
    this.#isAvailable = isAvailable;
    this.#store = store;
    this.#onChange = onChange;
  }

  /** Resumes hosting after a reload. Ahead of time, because a share sheet must open right after the tap. */
  async prepare() {
    const key = this.#store.load();
    this.#isHosting = this.#canHost() && key !== null;
    await this.#createIdentity(key ?? undefined);
  }

  get followedId() {
    return this.#followedId;
  }

  /** What a link needs to lead to the session, or null. Guests pass on the session that they follow. */
  get linkId() {
    return this.#followedId ?? this.#identity?.id ?? null;
  }

  isOwn(id) {
    return id !== null && id === this.#identity?.id;
  }

  /** From now on, publish() reaches the guests. */
  host() {
    if (this.#identity === null || this.#followedId !== null) return;
    this.#isHosting = true;
    this.#store.save(this.#identity.key);
  }

  /** @param {{targetMs: number|null, timeZone: string|null}} countdown ignored unless this device is the host */
  publish(countdown) {
    if (!this.#isHosting) return;
    this.#unsent = { ...this.#identity, countdown };
    this.#sendUnsent();
  }

  /** Guests of the old session keep their countdown; a later one gets a new id. */
  async stopHosting() {
    if (!this.#isHosting) return;
    this.#isHosting = false;
    this.#store.save(null);
    this.#identity = null;
    await this.#createIdentity();
  }

  /** @param {string|null} id from a link; nothing happens if it is null or the own one */
  follow(id) {
    if (!this.#isAvailable || id === null || this.isOwn(id)) return;
    this.stopFollowing();
    this.stopHosting();
    this.#followedId = id;
    this.#listen();
  }

  stopFollowing() {
    clearTimeout(this.#reopenTimer);
    this.#events?.close();
    this.#events = null;
    this.#followedId = null;
  }

  /** Browsers offer hashing only with HTTPS or on localhost. */
  #canHost() {
    return this.#isAvailable && Boolean(globalThis.crypto?.subtle);
  }

  async #createIdentity(key) {
    if (this.#canHost()) this.#identity = await createIdentity(key);
  }

  #listen() {
    const events = new EventSource(`${SESSIONS_URL}${encodeURIComponent(this.#followedId)}/events`);
    events.addEventListener('message', ({ data }) => this.#onChange(JSON.parse(data)));
    events.addEventListener('error', () => {
      // Browsers reconnect by themselves, but give up after an error page, for example while the server restarts.
      if (events.readyState !== EventSource.CLOSED) return;
      this.#reopenTimer = setTimeout(() => this.#listen(), RETRY_DELAY_MS);
    });
    this.#events = events;
  }

  /** One request at a time, so that an older countdown never overtakes a newer one. */
  async #sendUnsent() {
    if (this.#isSending) return;
    this.#isSending = true;
    while (this.#unsent !== null) {
      const sent = this.#unsent;
      const isSettled = await send(sent);
      if (!isSettled) await new Promise((resolve) => setTimeout(resolve, RETRY_DELAY_MS));
      else if (sent === this.#unsent) this.#unsent = null;
    }
    this.#isSending = false;
  }
}

/** @returns {Promise<boolean>} false if trying again may help */
async function send({ id, key, countdown }) {
  try {
    const { ok, status } = await fetch(SESSIONS_URL + id, {
      method: 'PUT',
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(countdown),
      keepalive: true, // Also arrives if the page is closed right after a reset.
      signal: AbortSignal.timeout?.(SEND_TIMEOUT_MS), // Older browsers wait as long as they like.
    });
    if (!ok) console.warn('Live session not updated:', status);
    // 429: a reverse proxy limits the requests, as docs/guides/hosting.md recommends.
    return status < 500 && status !== 429;
  } catch {
    return false; // Offline, or no answer in time.
  }
}
