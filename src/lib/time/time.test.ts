import { describe, expect, it } from 'vitest';
import { dayKey, dedupeEvents, formatDay, formatTime, startOfToday } from './format';
import { clockIsOff, clockOffset, focusSecondsLeft, pauseFocus, startFocus, initialFocus } from './clock';

const TZ = 'America/Chicago';

describe('all-day events', () => {
  it('stay on their calendar date in Chicago', () => {
    expect(formatDay('2026-03-06', TZ)).toBe('Mar 6');
    expect(dayKey('2026-03-06', TZ)).toBe('2026-03-06');
    expect(formatTime('2026-03-06', TZ, '12h')).toBe('All day');
  });
});

describe('server clock correction', () => {
  it('measures a 5 minute slow device', () => {
    expect(clockOffset(1_000_300_000 + 50, 1_000_000_000, 1_000_000_100)).toBe(300_000);
  });
  it('flags only drift over one minute', () => {
    expect(clockIsOff(60_000)).toBe(false);
    expect(clockIsOff(60_001)).toBe(true);
  });
});

describe('focus timer', () => {
  it('keeps exact time across a 10 minute sleep', () => {
    const started = startFocus(initialFocus, 0);
    expect(focusSecondsLeft(started, 600_000)).toBe(15 * 60);
    expect(focusSecondsLeft(pauseFocus(started, 600_000), 9_999_999)).toBe(15 * 60);
  });
});

describe('calendar list', () => {
  it('removes duplicate copies of the same event', () => {
    const e = { id: 'a', title: 'When we met', start: '2026-03-06', end: '2026-03-07', location: '' };
    expect(dedupeEvents([e, { ...e }, { ...e, id: 'b' }])).toHaveLength(1);
  });
  it('starts today at local midnight', () => {
    expect(startOfToday(new Date('2026-10-16T05:02:00Z'), TZ).toISOString()).toBe('2026-10-16T05:00:00.000Z');
  });
});
