/** Spatial focus movement for remote arrows: pick the nearest element in a direction. */
export type Box = { left: number; top: number; width: number; height: number };
export type Dir = 'left' | 'right' | 'up' | 'down';

export function arrowDir(key: string): Dir | null {
  switch (key) {
    case 'ArrowLeft':
      return 'left';
    case 'ArrowRight':
      return 'right';
    case 'ArrowUp':
      return 'up';
    case 'ArrowDown':
      return 'down';
    default:
      return null;
  }
}

const center = (b: Box) => ({ x: b.left + b.width / 2, y: b.top + b.height / 2 });

/** Index of the best candidate in `dir` from `from`, or -1. Off-axis distance counts 3× more. */
export function pickNext(from: Box, candidates: Box[], dir: Dir): number {
  const a = center(from);
  let best = -1;
  let bestScore = Infinity;
  candidates.forEach((b, i) => {
    const c = center(b);
    const dx = c.x - a.x;
    const dy = c.y - a.y;
    const main = dir === 'left' ? -dx : dir === 'right' ? dx : dir === 'up' ? -dy : dy;
    if (main <= 1) return;
    const off = dir === 'left' || dir === 'right' ? Math.abs(dy) : Math.abs(dx);
    const score = main + off * 3;
    if (score < bestScore) {
      bestScore = score;
      best = i;
    }
  });
  return best;
}

export const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
