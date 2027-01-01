const PLAY_KEYS = [' ', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'];

/**
 * Whether a key press starts the game or makes the animal jump. Apart from game.js, which loads only when
 * somebody plays. No: shortcuts such as Alt + Left, held keys, and keys that a control needs itself.
 * @param {KeyboardEvent} event
 */
export function isPlayKey({ key, repeat, altKey, ctrlKey, metaKey, target }) {
  if (!PLAY_KEYS.includes(key) || repeat || altKey || ctrlKey || metaKey) return false;
  return !target.closest(key === ' ' ? 'button, select, dialog' : 'select, dialog');
}
