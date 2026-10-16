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
