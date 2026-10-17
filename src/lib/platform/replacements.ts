import { z } from 'zod';

export const appStatuses = ['covered', 'planned', 'evaluate', 'blocker', 'review'] as const;
export type AppStatus = (typeof appStatuses)[number];
export const statusLabel: Record<AppStatus, string> = { covered: 'Covered', planned: 'Planned', evaluate: 'Needs evaluation', blocker: 'Blocker', review: 'Needs review' };

export const appPayloadSchema = z.object({
  purpose: z.string().max(400).default(''),
  required: z.boolean().default(true),
  notes: z.string().max(1000).default(''),
  replacement: z.string().max(400).default(''),
  status: z.enum(appStatuses).default('review'),
  source: z.enum(['detected', 'manual']).default('manual'),
});
export type AppPayload = z.infer<typeof appPayloadSchema>;
export const parseAppPayload = (p: unknown): AppPayload => { const r = appPayloadSchema.safeParse(p ?? {}); return r.success ? r.data : appPayloadSchema.parse({}); };

type CatalogItem = { name: string; match: string[]; purpose: string; replacement: string; status: AppStatus; required: boolean };
/** Suggested replacements for user apps; matched by Windows process name (case-insensitive). */
export const catalog: CatalogItem[] = [
  { name: 'Chrome', match: ['chrome'], purpose: 'Web browsing and this command center', replacement: 'Built-in Browser page (tabs, bookmarks, history)', status: 'covered', required: true },
  { name: 'VS Code', match: ['code'], purpose: 'Coding', replacement: 'VS Code for the web / code-server in the web runtime', status: 'evaluate', required: true },
  { name: 'ChatGPT', match: ['chatgpt'], purpose: 'AI assistant', replacement: 'ChatGPT web + command center AI', status: 'covered', required: false },
  { name: 'Codex', match: ['codex'], purpose: 'AI coding agent', replacement: 'Codex web in the web runtime', status: 'evaluate', required: false },
  { name: 'Copilot', match: ['copilot-runtime'], purpose: 'AI assistant', replacement: 'Copilot web', status: 'covered', required: false },
  { name: 'Slack', match: ['slack'], purpose: 'Team chat', replacement: 'Slack web app', status: 'covered', required: true },
  { name: 'Proton Drive', match: ['protondrive'], purpose: 'Cloud files', replacement: 'OS Drive (folder import from Proton, share links)', status: 'covered', required: true },
  { name: 'OneDrive', match: ['onedrive'], purpose: 'Microsoft cloud files', replacement: 'Move files into OS Drive, then retire', status: 'planned', required: false },
  { name: 'Proton VPN', match: ['protonvpn.client', 'protonvpnservice'], purpose: 'VPN', replacement: 'WireGuard VPN in the native network stack', status: 'planned', required: true },
  { name: 'File Explorer', match: ['explorer'], purpose: 'Files and desktop', replacement: 'OS Desktop and Drive pages', status: 'planned', required: true },
  { name: 'PowerShell / Terminal', match: ['powershell', 'openconsole'], purpose: 'Command line and PC companion', replacement: 'Native shell; companion replaced by native bridge', status: 'planned', required: true },
  { name: 'Phone Link', match: ['phoneexperiencehost', 'crossdeviceservice'], purpose: 'Phone connection', replacement: 'Command center app on your phone', status: 'covered', required: false },
  { name: 'Remote access', match: ['remoting_host', 'remotedesktopcompanion'], purpose: 'Remote access to this PC', replacement: 'Native remote access service', status: 'planned', required: false },
  { name: 'Meta Quest Link', match: ['ovrserver_x64', 'ovrservicelauncher', 'mixedrealitylinksvc'], purpose: 'VR headset', replacement: 'No replacement planned — keep Windows for VR or drop', status: 'blocker', required: false },
  { name: 'Logitech lighting', match: ['logi_lamparray_service'], purpose: 'Keyboard/mouse lighting', replacement: 'Native USB input driver (lighting optional)', status: 'planned', required: false },
  { name: 'Windows Security', match: ['msmpeng', 'securityhealthservice'], purpose: 'Security', replacement: 'Native permission model, signed updates and firewall', status: 'planned', required: true },
];

/** Builds app entries from running process names, skipping system processes and names already on the list. */
export function detectApps(processNames: string[], existingTitles: string[]) {
  const names = new Set(processNames.map((n) => n.toLowerCase()));
  const have = new Set(existingTitles.map((t) => t.trim().toLowerCase()));
  return catalog.filter((c) => c.match.some((m) => names.has(m)) && !have.has(c.name.toLowerCase())).map((c) => ({
    title: c.name,
    payload: { purpose: c.purpose, required: c.required, notes: '', replacement: c.replacement, status: 'review' as AppStatus, source: 'detected' as const, suggested: c.status },
  }));
}

export type HardwarePart = { part: string; detail: string; status: AppStatus };
/** Driver readiness rows for the reported hardware. Nothing is native yet, so every part starts as planned. */
export function hardwareParts(inv: { cpu?: string; gpus?: { name: string }[]; drives?: { model: string }[]; network?: { name: string }[]; displays?: { resolution?: string }[]; board?: string } | null): HardwarePart[] {
  if (!inv) return [];
  const j = (a: string[] | undefined) => (a && a.length ? a.join(', ') : 'Not reported');
  return [
    { part: 'Processor & board', detail: [inv.cpu, inv.board].filter(Boolean).join(' · ') || 'Not reported', status: 'planned' },
    { part: 'Graphics', detail: j(inv.gpus?.map((g) => g.name)), status: 'planned' },
    { part: 'Storage', detail: j(inv.drives?.map((d) => d.model)), status: 'planned' },
    { part: 'Wi-Fi / network', detail: j(inv.network?.map((n) => n.name)), status: 'planned' },
    { part: 'Display', detail: j(inv.displays?.map((d) => d.resolution || '').filter((r) => r && r.trim() !== 'x')), status: 'planned' },
    { part: 'Audio & USB input', detail: 'Realtek audio, USB keyboard/mouse', status: 'planned' },
  ];
}

/** Windows can retire only when every required app and every hardware part is covered. */
export function readiness(apps: { required: boolean; status: AppStatus }[], hardware: HardwarePart[]) {
  const required = apps.filter((a) => a.required);
  const coveredApps = apps.filter((a) => a.status === 'covered').length;
  const coveredHw = hardware.filter((h) => h.status === 'covered').length;
  const blockers = required.filter((a) => a.status === 'blocker').length;
  const canRetire = apps.length > 0 && hardware.length > 0 && required.every((a) => a.status === 'covered') && coveredHw === hardware.length;
  return { coveredApps, totalApps: apps.length, coveredHw, totalHw: hardware.length, blockers, canRetire };
}
