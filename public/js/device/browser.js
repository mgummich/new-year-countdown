/** Thin wrappers around optional browser features. Each one fails softly. */

/** Later moments do not fit into a Date. */
const LATEST_DATE_MS = 8.64e15;

/** Remembers the target so that an accidental reload does not end the party. */
export function createTargetStore(key, getStorage = () => globalThis.localStorage) {
  const store = createChoiceStore(key, getStorage);
  return {
    /** @returns {{targetMs: number, timeZone: string|null, sessionId: string|null}|null} */
    load() {
      try {
        const saved = JSON.parse(store.load());
        // Earlier versions saved the plain number.
        const { targetMs, timeZone = null, sessionId = null } = typeof saved === 'number' ? { targetMs: saved } : saved;
        const isTarget = Number.isFinite(targetMs) && targetMs > 0 && targetMs <= LATEST_DATE_MS;
        return isTarget ? { targetMs, timeZone, sessionId } : null;
      } catch {
        return null;
      }
    },
    /** `sessionId` names the live session that the countdown follows. */
    save(targetMs, timeZone = null, sessionId = null) {
      store.save(targetMs === null ? null : JSON.stringify({ targetMs, timeZone, sessionId }));
    },
  };
}

/** @typedef {ReturnType<typeof createChoiceStore>} ChoiceStore */

/** Remembers one text, such as the chosen language or design. */
export function createChoiceStore(key, getStorage = () => globalThis.localStorage) {
  // Even reading `localStorage` can throw (blocked cookies), hence the getter and the try blocks.
  return {
    /** @returns {string|null} */
    load() {
      try {
        return getStorage().getItem(key);
      } catch {
        return null;
      }
    },
    /** @param {string|null} choice null forgets it */
    save(choice) {
      try {
        if (choice === null) getStorage().removeItem(key);
        else getStorage().setItem(key, choice);
      } catch {
        // Without storage everything still works; it just cannot survive a reload.
      }
    },
  };
}

/** Browsers offer neither way on pages without HTTPS, except on localhost. */
export const canShareLinks = () => Boolean(navigator.share ?? navigator.clipboard);

/**
 * Opens the share sheet of the device or, without one, copies the link.
 * @returns {Promise<boolean>} whether the link was copied, which the visitor cannot see otherwise
 */
export async function shareLink({ title, url }) {
  try {
    if (navigator.share) {
      await navigator.share({ title, url });
      return false;
    }
  } catch (error) {
    if (error.name === 'AbortError') return false; // The visitor closed the sheet.
  }
  try {
    await navigator.clipboard.writeText(url);
    return true;
  } catch (error) {
    console.warn('Sharing is not available:', error);
    return false;
  }
}

/** Keeps the screen on while enabled. */
export function createScreenWakeLock() {
  let wanted = false;
  let lock = null;

  async function acquire() {
    if (!wanted || document.hidden || !navigator.wakeLock) return;
    try {
      const acquired = await navigator.wakeLock.request('screen');
      // Requests can overlap: keep one lock only, or disable() would miss the others.
      if (wanted && (lock === null || lock.released)) lock = acquired;
      else await acquired.release();
    } catch {
      // Refused, for example in battery saver mode.
    }
  }

  // The browser drops the lock whenever the page is hidden.
  document.addEventListener('visibilitychange', acquire);

  return {
    enable() {
      wanted = true;
      return acquire();
    },
    disable() {
      wanted = false;
      lock?.release().catch(() => {});
      lock = null;
    },
  };
}

export function setUpFullscreenButton(button) {
  const root = document.documentElement;
  // Older Safari versions only know the prefixed names; iPhones may support neither.
  const request = root.requestFullscreen ?? root.webkitRequestFullscreen;
  const exit = document.exitFullscreen ?? document.webkitExitFullscreen;
  if (!request) {
    button.hidden = true;
    return;
  }
  button.addEventListener('click', async () => {
    const isFullscreen = document.fullscreenElement ?? document.webkitFullscreenElement;
    try {
      await (isFullscreen ? exit.call(document) : request.call(root));
    } catch {
      button.hidden = true;
    }
  });
}

/** Shows the button while the browser offers to install the site; Safari and Firefox never do. */
export function setUpInstallButton(button) {
  let offer = null;
  addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault(); // Otherwise Chrome on Android adds its own banner.
    offer = event;
    button.hidden = false;
  });
  addEventListener('appinstalled', () => {
    button.hidden = true;
  });
  button.addEventListener('click', async () => {
    button.hidden = true; // Each offer works only once; the browser may make a new one later.
    try {
      await offer.prompt();
    } catch (error) {
      console.warn('Installing is not available:', error);
    }
  });
}

export async function registerServiceWorker(url) {
  if (!('serviceWorker' in navigator)) return;
  try {
    await navigator.serviceWorker.register(url);
  } catch (error) {
    console.warn('Offline mode is not available:', error);
  }
}
