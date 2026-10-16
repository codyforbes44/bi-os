import { describe, expect, it } from 'vitest';
import { appendHistory, evaluateAlerts, messageBodySchema, pcPostSchema } from './messages';

const base = { ram: 50, disk: 50, restartPending: false, justStarted: false };
const empty = { ramHighSince: null, lastSent: {} };

describe('pc alerts', () => {
  it('memory alert only after 2 minutes above 90%', () => {
    const a = evaluateAlerts({ ...base, ram: 95 }, empty, 0);
    expect(a.send).toEqual([]);
    expect(evaluateAlerts({ ...base, ram: 95 }, a.state, 119_000).send).toEqual([]);
    expect(evaluateAlerts({ ...base, ram: 95 }, a.state, 120_000).send).toEqual(['ram']);
  });
  it('memory dropping resets the 2-minute timer', () => {
    const a = evaluateAlerts({ ...base, ram: 95 }, empty, 0);
    const b = evaluateAlerts(base, a.state, 60_000);
    expect(evaluateAlerts({ ...base, ram: 95 }, b.state, 130_000).send).toEqual([]);
  });
  it('disk alert under 10% free', () => {
    expect(evaluateAlerts({ ...base, disk: 91 }, empty, 0).send).toEqual(['disk']);
    expect(evaluateAlerts({ ...base, disk: 89 }, empty, 0).send).toEqual([]);
  });
  it('each alert at most once per hour', () => {
    const a = evaluateAlerts({ ...base, restartPending: true }, empty, 0);
    expect(a.send).toEqual(['restart']);
    expect(evaluateAlerts({ ...base, restartPending: true }, a.state, 59 * 60_000).send).toEqual([]);
    expect(evaluateAlerts({ ...base, restartPending: true }, a.state, 60 * 60_000).send).toEqual(['restart']);
  });
});

describe('pc messages', () => {
  it('bodies are 1 to 1000 characters', () => {
    expect(messageBodySchema.safeParse('').success).toBe(false);
    expect(messageBodySchema.safeParse('x'.repeat(1000)).success).toBe(true);
    expect(messageBodySchema.safeParse('x'.repeat(1001)).success).toBe(false);
  });
  it('PC can only post messages or alerts', () => {
    expect(pcPostSchema.safeParse({ kind: 'command', body: 'hi' }).success).toBe(false);
  });
  it('history keeps the newest 120 readings', () => {
    let h: unknown = [];
    for (let i = 0; i < 130; i++) h = appendHistory(h, { t: String(i), cpu: i, ram: 1, disk: 1, network: null });
    expect((h as { t: string }[]).length).toBe(120);
    expect((h as { t: string }[])[0]!.t).toBe('10');
  });
});
