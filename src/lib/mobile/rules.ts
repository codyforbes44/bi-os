import { z } from 'zod';

export const PHONE_INTERVAL_MS = 15_000;
export const PHONE_STALE_MS = 60_000;
export const phoneReadingSchema = z.object({
  deviceId: z.string().uuid(),
  active: z.boolean(),
  batteryPct: z.number().int().min(0).max(100).nullable(),
  charging: z.boolean().nullable(),
  online: z.boolean(),
  effectiveType: z.enum(['slow-2g', '2g', '3g', '4g']).nullable(),
  downlinkMbps: z.number().min(0).max(10000).nullable(),
  rttMs: z.number().min(0).max(60000).nullable(),
}).strict();
export const savedPhoneSchema = phoneReadingSchema.extend({ receivedAt: z.string().datetime() });
export type PhoneReading = z.infer<typeof phoneReadingSchema>;
export type SavedPhone = z.infer<typeof savedPhoneSchema>;
export function phoneIsLive(phone: SavedPhone, now: number) {
  const age = now - Date.parse(phone.receivedAt);
  return phone.active && age >= 0 && age < PHONE_STALE_MS;
}
export function phoneBriefing(payloads: unknown[], now: number): string {
  const phones = payloads.flatMap((p) => {
    const parsed = savedPhoneSchema.safeParse(p);
    return parsed.success ? [parsed.data] : [];
  });
  if (!phones.length) return 'Android companion: no saved phone readings.';
  return phones.map((p, i) => `Android phone ${i + 1}: ${phoneIsLive(p, now) ? 'live (app open)' : 'last-known (sharing stopped or app not visible)'}. Received ${p.receivedAt}. Battery: ${p.batteryPct === null ? 'not reported' : `${p.batteryPct}%`}; charging: ${p.charging === null ? 'not reported' : p.charging}; browser connection: ${p.online ? 'online' : 'offline'}; effective network class: ${p.effectiveType ?? 'not reported'}; estimated downlink Mbps: ${p.downlinkMbps ?? 'not reported'}; estimated RTT ms: ${p.rttMs ?? 'not reported'}. CPU, RAM usage, temperature, installed apps, Wi-Fi SSID and location are not available. Connection figures are browser estimates, not a speed test.`).join('\n');
}