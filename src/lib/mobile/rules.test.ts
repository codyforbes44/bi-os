import { describe, expect, it } from 'vitest';
import { phoneBriefing, phoneIsLive, phoneReadingSchema, PHONE_INTERVAL_MS } from './rules';
import { phoneCapabilities, type PhoneNavigator } from '@/lib/platform/bridge';
const reading = { deviceId: '1f40a971-944e-4ad9-a3aa-1939f02bdf0b', active: true, batteryPct: 73, charging: false, online: true, effectiveType: '4g' as const, downlinkMbps: 10, rttMs: 50, receivedAt: '2026-10-17T03:00:00.000Z' };
describe('Android foreground companion', () => {
  it('sends on a 15-second cadence', () => expect(PHONE_INTERVAL_MS).toBe(15000));
  it('does not treat stopped readings as live', () => expect(phoneIsLive({ ...reading, active: false }, Date.parse(reading.receivedAt))).toBe(false));
  it('expires readings after 60 seconds', () => expect(phoneIsLive(reading, Date.parse(reading.receivedAt) + 60000)).toBe(false));
  it('rejects battery values above 100 percent', () => { const { receivedAt, ...input } = reading; expect(phoneReadingSchema.safeParse({ ...input, batteryPct: 101 }).success).toBe(false); });
  it('allows genuinely unsupported battery readings', () => { const { receivedAt, ...input } = reading; expect(phoneReadingSchema.parse({ ...input, batteryPct: null, charging: null }).batteryPct).toBeNull(); });
  it('uses saved numbers in the briefing', () => expect(phoneBriefing([reading], Date.parse(reading.receivedAt))).toContain('Battery: 73%'));
  it('checks Android and API support rather than assuming availability', () => expect(phoneCapabilities({ userAgent: 'iPhone', getBattery: async () => ({ level: 1, charging: true }) } as PhoneNavigator).battery).toBe(false));
});