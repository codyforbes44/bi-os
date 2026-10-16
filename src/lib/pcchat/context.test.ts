import { describe, expect, it } from 'vitest';
import { pcBriefing, trimHistory } from './context';

const now = Date.parse('2026-10-16T16:40:00Z');

describe('pc briefing', () => {
  it('says not connected when there is no companion', () => {
    expect(pcBriefing(null, now)).toContain('not connected');
  });
  it('marks readings older than a minute as offline', () => {
    const b = pcBriefing({ updated_at: '2026-10-16T16:30:00Z', readings: { cpu: 5 } }, now);
    expect(b).toContain('offline — last reading 10 minutes ago');
  });
  it('includes live processes', () => {
    const b = pcBriefing({ updated_at: '2026-10-16T16:39:50Z', readings: { cpu: 5, processes: [{ name: 'chrome', cpu: 12 }] } }, now);
    expect(b).toContain('online');
    expect(b).toContain('chrome');
  });
  it('keeps only the last 60 messages', () => {
    expect(trimHistory(Array.from({ length: 70 }, (_, i) => i))[0]).toBe(10);
  });
});
