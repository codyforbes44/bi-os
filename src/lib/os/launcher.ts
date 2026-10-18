import { z } from 'zod';

export type LauncherItem = { id: string; label: string; to: string; tone: string };

/** Every real page the desktop can pin. */
export const LAUNCHER_ITEMS: LauncherItem[] = [
  { id: 'browser', label: 'Browser', to: '/browser', tone: 'red' },
  { id: 'media', label: 'Media', to: '/media', tone: 'blue' },
  { id: 'drive', label: 'Drive', to: '/drive', tone: 'cream' },
  { id: 'dashboard', label: 'Dashboard', to: '/dashboard', tone: 'pink' },
  { id: 'sheets', label: 'Sheets', to: '/sheets', tone: 'green' },
  { id: 'tasks', label: 'Task Manager', to: '/os/tasks', tone: 'violet' },
  { id: 'system', label: 'System', to: '/system', tone: 'cyan' },
  { id: 'weather', label: 'Weather', to: '/home', tone: 'sky' },
  { id: 'mail', label: 'Mail', to: '/communications', tone: 'red' },
  { id: 'calendar', label: 'Calendar', to: '/calendar', tone: 'blue' },
  { id: 'settings', label: 'Settings', to: '/settings', tone: 'yellow' },
  { id: 'apps', label: 'Apps', to: '/inventory', tone: 'blue' },
  { id: 'replacement', label: 'Windows Replacement', to: '/os/replacement', tone: 'violet' },
  { id: 'contacts', label: 'Contacts', to: '/contacts', tone: 'pink' },
  { id: 'assistant', label: 'Assistant', to: '/assistant', tone: 'cyan' },
  { id: 'pcstatus', label: 'PC Status', to: '/pc-status', tone: 'green' },
  { id: 'pcchat', label: 'PC Chat', to: '/pc-chat', tone: 'cyan' },
  { id: 'analytics', label: 'Analytics', to: '/analytics', tone: 'green' },
  { id: 'suite', label: '3BI Suite', to: '/suite', tone: 'violet' },
];

export const MAX_CARDS = 3;
export const launcherSchema = z.object({
  cards: z.array(z.string()).max(MAX_CARDS),
  shortcuts: z.array(z.string()).max(LAUNCHER_ITEMS.length),
  wallpaper: z.enum(['aurora', 'teal']).default('aurora'),
  /** Drive image shown behind the launcher; null uses the gradient wallpaper. */
  wallpaperImageId: z.string().uuid().nullable().default(null),
});
export type LauncherLayout = z.infer<typeof launcherSchema>;

export const DEFAULT_LAYOUT: LauncherLayout = {
  cards: ['browser', 'media', 'drive'],
  shortcuts: ['dashboard', 'sheets', 'tasks', 'system', 'weather', 'mail', 'calendar', 'settings', 'apps', 'replacement'],
  wallpaper: 'aurora',
  wallpaperImageId: null,
};

const known = new Set(LAUNCHER_ITEMS.map((i) => i.id));
/** Parse a saved layout; drop unknown/duplicate ids, never show one page twice. */
export function normalizeLayout(raw: unknown): LauncherLayout {
  const p = launcherSchema.safeParse(raw);
  if (!p.success) return DEFAULT_LAYOUT;
  const seen = new Set<string>();
  const keep = (ids: string[]) => ids.filter((id) => known.has(id) && !seen.has(id) && seen.add(id));
  return { cards: keep(p.data.cards), shortcuts: keep(p.data.shortcuts), wallpaper: p.data.wallpaper, wallpaperImageId: p.data.wallpaperImageId };
}

export const itemById = (id: string) => LAUNCHER_ITEMS.find((i) => i.id === id);

/** Toggle where a page is pinned: none -> shortcut -> card (if room) -> none. */
export function cyclePin(l: LauncherLayout, id: string): LauncherLayout {
  if (l.cards.includes(id)) return { ...l, cards: l.cards.filter((x) => x !== id) };
  if (l.shortcuts.includes(id)) {
    const shortcuts = l.shortcuts.filter((x) => x !== id);
    return l.cards.length < MAX_CARDS ? { ...l, shortcuts, cards: [...l.cards, id] } : { ...l, shortcuts };
  }
  return { ...l, shortcuts: [...l.shortcuts, id] };
}

/** Arrow-key focus over a flat list laid out as rows of `cols`. */
export function moveFocus(index: number, key: string, total: number, cols: number): number {
  if (total <= 0) return 0;
  const d = key === 'ArrowRight' ? 1 : key === 'ArrowLeft' ? -1 : key === 'ArrowDown' ? cols : key === 'ArrowUp' ? -cols : 0;
  return Math.min(total - 1, Math.max(0, index + d));
}
