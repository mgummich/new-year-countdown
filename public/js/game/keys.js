const PLAY_KEYS = [' ', 'Enter', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'];

/**
 * Whether a key press counts towards starting the game, or makes the animal jump. Held keys, shortcuts such as
 * Alt + Left, and keys that a control needs itself do not. Not in game.js, because that loads only on demand.
 * @param {KeyboardEvent} event
 */
export function isPlayKey({ key, repeat, altKey, ctrlKey, metaKey, target }) {
  if (!PLAY_KEYS.includes(key) || repeat || altKey || ctrlKey || metaKey) return false;
  return !target.closest(key.startsWith('Arrow') ? 'select, dialog' : 'button, select, dialog');
}
