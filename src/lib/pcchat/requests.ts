import { z } from 'zod';

/** Read-only lookups the PC companion can run on request. Each maps to a fixed PowerShell block in the companion. */
export const LOOKUPS = {
  uptime: 'How long the PC has been on and when it last restarted',
  startup_apps: 'Apps set to start when Windows starts',
  recent_errors: 'Recent errors from the Windows System and Application logs (last 24 hours)',
  installed_programs: 'Installed programs with versions',
  top_cpu: 'Processes using the most CPU right now',
  services: 'Running Windows services',
  disks: 'Every drive with free and used space',
  folder_sizes: 'Sizes of the main user folders (Desktop, Documents, Downloads, Pictures, Videos, Music)',
  network: 'Network adapters, IP addresses and whether the internet is reachable',
  windows_update: 'Recently installed Windows updates and whether a restart is pending',
} as const;
export type LookupName = keyof typeof LOOKUPS;
export const lookupNames = Object.keys(LOOKUPS) as [LookupName, ...LookupName[]];

/** Processes the companion must never close, whatever is approved. */
export const PROTECTED_PROCESSES = [
  'system', 'idle', 'registry', 'smss', 'csrss', 'wininit', 'winlogon', 'services', 'lsass', 'lsaiso', 'svchost',
  'dwm', 'explorer', 'fontdrvhost', 'sihost', 'ctfmon', 'spoolsv', 'msmpeng', 'securityhealthservice',
  'powershell', 'pwsh', 'conhost', 'windowsterminal', 'memory compression',
];

export const processNameSchema = z.string().trim().regex(/^[A-Za-z0-9._ -]{1,64}$/);

/** Validates a close-app request: a plain process name that isn't protected. */
export function closeAppCheck(raw: string): { ok: true; name: string } | { ok: false; reason: string } {
  const name = raw.trim().replace(/\.exe$/i, '');
  if (!processNameSchema.safeParse(name).success) return { ok: false, reason: 'That is not a valid app name.' };
  if (PROTECTED_PROCESSES.includes(name.toLowerCase())) return { ok: false, reason: `${name} is part of Windows or the companion and can't be closed from here.` };
  return { ok: true, name };
}

/** How long a lookup or an approved action may wait for the PC before it's dropped. */
export const REQUEST_TTL_MS = 5 * 60_000;
export const MAX_RESULT_CHARS = 20_000;

export const resultSchema = z.object({
  id: z.string().uuid(),
  ok: z.boolean(),
  result: z.unknown(),
});

/** Bound a result so a huge lookup can't flood the chat or database. */
export function boundResult(result: unknown): unknown {
  const text = JSON.stringify(result ?? null);
  return text.length <= MAX_RESULT_CHARS ? result : { truncated: true, text: text.slice(0, MAX_RESULT_CHARS) };
}

export const isExpired = (createdAt: string, now: number) => now - Date.parse(createdAt) > REQUEST_TTL_MS;
