import { describe, expect, it } from 'vitest';
import { cyclePin, DEFAULT_LAYOUT, moveFocus, normalizeLayout } from './launcher';

describe('launcher', () => {
  it('falls back to the default layout for bad data', () => {
    expect(normalizeLayout({ cards: 'x' })).toEqual(DEFAULT_LAYOUT);
  });
  it('drops unknown and duplicate pages', () => {
    expect(normalizeLayout({ cards: ['drive', 'nope'], shortcuts: ['drive', 'mail'] })).toEqual({ cards: ['drive'], shortcuts: ['mail'], wallpaper: 'aurora', wallpaperImageId: null });
  });
  it('allows at most three large cards', () => {
    const l = cyclePin(DEFAULT_LAYOUT, 'mail');
    expect(l.cards).toHaveLength(3);
    expect(l.shortcuts).not.toContain('mail');
  });
  it('promotes a shortcut to a card when there is room', () => {
    const l = cyclePin({ ...DEFAULT_LAYOUT, cards: ['drive'] }, 'mail');
    expect(l.cards).toEqual(['drive', 'mail']);
  });
  it('moves focus by rows and clamps at the edges', () => {
    expect(moveFocus(1, 'ArrowDown', 10, 4)).toBe(5);
    expect(moveFocus(0, 'ArrowUp', 10, 4)).toBe(0);
    expect(moveFocus(9, 'ArrowRight', 10, 4)).toBe(9);
  });
});
import { describe as d2, it as i2, expect as e2 } from 'vitest';
d2('wallpaper image', () => {
  i2('keeps a saved Drive image id', () => {
    const id = '6bcb7299-74ca-4934-9590-98505daf3439';
    e2(normalizeLayout({ cards: [], shortcuts: [], wallpaperImageId: id }).wallpaperImageId).toBe(id);
  });
});
