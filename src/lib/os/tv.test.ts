import { describe, expect, it } from 'vitest';
import { colorButton, COLOR_PAGES, isTvBack, isWebOS, parseTvStart, TV_START_PATH } from './tv';
import { pickNext } from './spatial';

describe('tv remote', () => {
  it('maps color buttons to the agreed pages', () => {
    expect(COLOR_PAGES[colorButton('', 403)!].to).toBe('/tv');
    expect(COLOR_PAGES[colorButton('', 404)!].to).toBe('/pc-chat');
    expect(COLOR_PAGES[colorButton('', 405)!].to).toBe('/dashboard');
    expect(COLOR_PAGES[colorButton('ColorF3Blue', 0)!].to).toBe('/media');
    expect(colorButton('a', 65)).toBeNull();
  });
  it('recognises the webOS Back key and user agent', () => {
    expect(isTvBack(461)).toBe(true);
    expect(isTvBack(8)).toBe(false);
    expect(isWebOS('Mozilla/5.0 (Web0S; Linux/SmartTV)')).toBe(true);
    expect(isWebOS('Mozilla/5.0 (Windows NT 10.0)')).toBe(false);
  });
  it('opening page defaults to Desktop', () => {
    expect(TV_START_PATH[parseTvStart('monitor')]).toBe('/tv');
    expect(TV_START_PATH[parseTvStart('junk')]).toBe('/os/desktop');
  });
});

describe('spatial focus', () => {
  const box = (left: number, top: number) => ({ left, top, width: 10, height: 10 });
  const items = [box(100, 0), box(0, 100), box(100, 100), box(-100, 0)];
  it('moves to the nearest element in the pressed direction', () => {
    expect(pickNext(box(0, 0), items, 'right')).toBe(0);
    expect(pickNext(box(0, 0), items, 'down')).toBe(1);
    expect(pickNext(box(0, 0), items, 'left')).toBe(3);
    expect(pickNext(box(0, 0), items, 'up')).toBe(-1);
  });
});
