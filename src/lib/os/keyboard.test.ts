import { describe, expect, it } from 'vitest';
import { keyRows, applyKey, KEY_ROWS, moveKey, OSK_ATTR, remoteSuppressed } from './keyboard';

describe('on-screen keyboard', () => {
  it('arrows move and wrap', () => {
    expect(moveKey({ row: 1, col: 0 }, 'right')).toEqual({ row: 1, col: 1 });
    expect(moveKey({ row: 1, col: 0 }, 'left')).toEqual({ row: 1, col: 9 });
    expect(moveKey({ row: 0, col: 3 }, 'up')).toEqual({ row: 4, col: 2 });
  });
  it('moving down onto the short action row clamps the column', () => {
    const p = moveKey({ row: 3, col: 8 }, 'down');
    expect(KEY_ROWS[p.row]![p.col]).toBe('CLOSE');
  });
  it('keys edit the text', () => {
    expect(applyKey('hi', 'SPACE').text).toBe('hi ');
    expect(applyKey('hi', 'DEL').text).toBe('h');
    expect(applyKey('hi', '5').text).toBe('hi5');
    expect(applyKey('hi', 'SEND').action).toBe('send');
  });
  it('has every letter of a full QWERTY keyboard', () => {
    const keys = keyRows().flat().join('');
    for (const ch of 'abcdefghijklmnopqrstuvwxyz0123456789') expect(keys).toContain(ch);
  });
  it('shift capitalises letters and the symbols layer keeps the same shape', () => {
    expect(keyRows('letters', true)[1]![0]).toBe('Q');
    expect(keyRows('symbols').map((r) => r.length)).toEqual(keyRows().map((r) => r.length));
    expect(applyKey('a', 'SHIFT').action).toBe('shift');
    expect(applyKey('a', 'SYM').action).toBe('layer');
  });
  it('remote channel keys are suppressed while the keyboard is open', () => {
    const el = { hasAttribute: (n: string) => n === OSK_ATTR };
    expect(remoteSuppressed({ documentElement: el })).toBe(true);
    expect(remoteSuppressed({ documentElement: { hasAttribute: () => false } })).toBe(false);
  });
});
