/** On-screen keyboard for TV remotes: a fixed grid navigated with arrows. */
export type Layer = 'letters' | 'symbols';
const LETTERS: string[][] = [
  ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'],
  ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p'],
  ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l'],
  ['SHIFT', 'z', 'x', 'c', 'v', 'b', 'n', 'm', 'DEL'],
  ['SYM', ',', 'SPACE', '.', '?', 'SEND', 'CLOSE'],
];
const SYMBOLS: string[][] = [
  ['!', '@', '#', '$', '%', '^', '&', '*', '(', ')'],
  ['-', '_', '=', '+', '/', '\\', ':', ';', '"', "'"],
  ['[', ']', '{', '}', '<', '>', '~', '|', '`'],
  ['SHIFT', '€', '£', '°', '•', '…', '¿', '¡', 'DEL'],
  ['ABC', ',', 'SPACE', '.', '?', 'SEND', 'CLOSE'],
];
/** Full QWERTY layout; both layers share row lengths so the highlighted key stays put when switching. */
export function keyRows(layer: Layer = 'letters', shift = false): string[][] {
  const rows = layer === 'symbols' ? SYMBOLS : LETTERS;
  return shift && layer === 'letters' ? rows.map((r) => r.map((k) => (k.length === 1 ? k.toUpperCase() : k))) : rows;
}
export const KEY_ROWS = keyRows();
export type KeyPos = { row: number; col: number };
export type Dir = 'up' | 'down' | 'left' | 'right';

/** Move focus; columns clamp to the target row's length and edges wrap. */
export function moveKey(pos: KeyPos, dir: Dir, rows = KEY_ROWS): KeyPos {
  if (dir === 'left' || dir === 'right') {
    const len = rows[pos.row]!.length;
    return { row: pos.row, col: (pos.col + (dir === 'right' ? 1 : -1) + len) % len };
  }
  const row = (pos.row + (dir === 'down' ? 1 : -1) + rows.length) % rows.length;
  const prevLen = rows[pos.row]!.length;
  const len = rows[row]!.length;
  const col = Math.min(len - 1, Math.floor((pos.col / prevLen) * len));
  return { row, col };
}

/** Apply a pressed key to the draft text. */
export function applyKey(text: string, key: string): { text: string; action?: 'send' | 'close' | 'shift' | 'layer' } {
  if (key === 'SHIFT') return { text, action: 'shift' };
  if (key === 'SYM' || key === 'ABC') return { text, action: 'layer' };
  if (key === 'SPACE') return { text: text + ' ' };
  if (key === 'DEL') return { text: text.slice(0, -1) };
  if (key === 'SEND') return { text, action: 'send' };
  if (key === 'CLOSE') return { text, action: 'close' };
  return { text: text + key };
}

export const ARROW_DIRS: Record<string, Dir> = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right' };

/** Set while the on-screen keyboard owns the remote, so channel keys type instead of switching pages. */
export const OSK_ATTR = 'data-osk-open';
export const remoteSuppressed = (doc: { documentElement: { hasAttribute(n: string): boolean } }) =>
  doc.documentElement.hasAttribute(OSK_ATTR);
