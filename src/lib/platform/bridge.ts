import { z } from 'zod';

/** Platform-neutral capability bridge (see docs/operating-system/platform-contract.md). */
export type Capability = 'display' | 'tasks.read' | 'tasks.control' | 'power' | 'network' | 'audio' | 'updates' | 'files.sync';
export type PlatformKind = 'web' | 'windows-companion' | 'native';
export type CapabilityState = 'available' | 'read-only' | 'unsupported';

export const processSchema = z.object({
  name: z.string().trim().min(1).max(120),
  pid: z.number().int().min(0).max(4294967295),
  cpu: z.number().min(0).max(100).nullable(),
  memoryMb: z.number().min(0).max(1048576),
});
export const processListSchema = z.array(processSchema).max(200);
export type ProcessInfo = z.infer<typeof processSchema>;

/** Read-only hardware inventory reported once by the Windows companion. No serial numbers or MACs. */
export const inventorySchema = z.object({
  cpu: z.string().trim().min(1).max(120),
  cores: z.number().int().min(1).max(512).nullable(),
  os: z.string().trim().min(1).max(160),
  gpus: z.array(z.object({ name: z.string().trim().min(1).max(120), driver: z.string().trim().max(60).nullable() })).max(4),
  ramTotalGb: z.number().min(0).max(4096),
  ramSlots: z.array(z.object({ capacityGb: z.number().min(0).max(512), speed: z.number().int().min(0).max(100000).nullable() })).max(16),
  drives: z.array(z.object({ model: z.string().trim().min(1).max(120), sizeGb: z.number().min(0).max(1048576), interface: z.string().trim().max(60).nullable() })).max(8),
  board: z.string().trim().max(160).nullable(),
  bios: z.string().trim().max(160).nullable(),
  network: z.array(z.object({ name: z.string().trim().min(1).max(120), linkMbps: z.number().min(0).max(1000000).nullable() })).max(4),
  displays: z.array(z.object({ resolution: z.string().trim().max(20), refreshHz: z.number().min(0).max(1000).nullable() })).max(4),
  collectedAt: z.string().datetime(),
});
export type PcInventory = z.infer<typeof inventorySchema>;

export function capabilities(kind: PlatformKind): Record<Capability, CapabilityState> {
  const none: Record<Capability, CapabilityState> = { display: 'unsupported', 'tasks.read': 'unsupported', 'tasks.control': 'unsupported', power: 'unsupported', network: 'unsupported', audio: 'unsupported', updates: 'unsupported', 'files.sync': 'unsupported' };
  if (kind === 'web') return { ...none, display: 'read-only' };
  // The Windows companion is read-only by agreement: never grant control.
  if (kind === 'windows-companion') return { ...none, display: 'read-only', 'tasks.read': 'read-only', network: 'read-only' };
  // Native: every capability is still decided by the native system's own permission check at runtime.
  return { ...none, display: 'available', 'tasks.read': 'available', 'tasks.control': 'available', power: 'available', network: 'available', audio: 'available', updates: 'available', 'files.sync': 'available' };
}

export function detectPlatform(companionFresh: boolean): PlatformKind {
  if (typeof window !== 'undefined' && (window as any).commandOS?.version) return 'native';
  return companionFresh ? 'windows-companion' : 'web';
}

/** Runtime-checked, foreground-only Android browser APIs; never implies native access. */
export type PhoneBattery = { level: number; charging: boolean };
export type PhoneNavigator = Navigator & {
  getBattery?: () => Promise<PhoneBattery>;
  connection?: { effectiveType?: string; downlink?: number; rtt?: number };
};
export function phoneCapabilities(nav: PhoneNavigator) {
  const android = /Android/i.test(nav.userAgent);
  return { android, battery: android && typeof nav.getBattery === 'function', network: android && !!nav.connection };
}
