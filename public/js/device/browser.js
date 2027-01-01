/** Thin wrappers around optional browser features. Each one fails softly. */

/** Remembers the target so that an accidental reload does not end the party. */
export function createTargetStore(key, getStorage = () => globalThis.localStorage) {
  // Even reading `localStorage` can throw (blocked cookies), hence the getter and the try blocks.
  return {
    /** @returns {{targetMs: number, timeZone: string|null}|null} */
    load() {
      try {
        const saved = JSON.parse(getStorage().getItem(key));
        // Earlier versions saved the plain number.
        const { targetMs, timeZone = null } = typeof saved === 'number' ? { targetMs: saved } : saved;
        return Number.isFinite(targetMs) && targetMs > 0 ? { targetMs, timeZone } : null;
      } catch {
        return null;
      }
    },
    save(targetMs, timeZone = null) {
      try {
        if (targetMs === null) getStorage().removeItem(key);
        else getStorage().setItem(key, JSON.stringify({ targetMs, timeZone }));
      } catch {
        // Without storage the countdown still works; it just cannot survive a reload.
      }
    },
  };
}

/** Remembers something chosen on the page: the language or the design. */
export function createChoiceStore(key, getStorage = () => globalThis.localStorage) {
  return {
    /** @returns {string|null} */
    load() {
      try {
        return getStorage().getItem(key);
      } catch {
        return null;
      }
    },
    save(choice) {
      try {
        getStorage().setItem(key, choice);
      } catch {
        // Without storage the choice lasts until the next reload.
      }
    },
  };
}

/** Changes one parameter of the address without reloading the page; null removes it. */
export function setAddressParameter(name, value) {
  const url = new URL(location.href);
  if (url.searchParams.get(name) === value) return;
  if (value === null) url.searchParams.delete(name);
  else url.searchParams.set(name, value);
  // Slashes are allowed here, and `?city=Asia/Tokyo` is easier to read and to type.
  url.search = url.searchParams.toString().replaceAll('%2F', '/');
  history.replaceState(null, '', url);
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
