import { z } from 'zod';

export const SEARCH_URL = 'https://duckduckgo.com/?q=';
export const MAX_TABS = 8;
export const MAX_HISTORY = 50;

/** Turns address-bar input into a safe http(s) URL; anything that is not a URL becomes a search. */
export function resolveInput(raw: string): string | null {
  const s = raw.trim();
  if (!s || s.length > 2000) return null;
  const candidate = /^https?:\/\//i.test(s) ? s : /^[\w-]+(\.[\w-]+)+(\/\S*)?$/.test(s) ? `https://${s}` : null;
  if (candidate) {
    try {
      const u = new URL(candidate);
      if (u.protocol === 'http:' || u.protocol === 'https:') return u.toString();
    } catch { /* fall through to search */ }
  }
  return SEARCH_URL + encodeURIComponent(s);
}

export type Tab = { id: string; url: string; title: string };

export function addTab(tabs: Tab[], url: string): { tabs: Tab[]; active: string } {
  const tab = { id: crypto.randomUUID(), url, title: hostOf(url) };
  return { tabs: [...tabs, tab].slice(-MAX_TABS), active: tab.id };
}

export function closeTab(tabs: Tab[], id: string, active: string): { tabs: Tab[]; active: string | null } {
  const next = tabs.filter((t) => t.id !== id);
  if (active !== id) return { tabs: next, active };
  const i = tabs.findIndex((t) => t.id === id);
  return { tabs: next, active: next[Math.min(i, next.length - 1)]?.id ?? null };
}

export function hostOf(url: string): string {
  try { return new URL(url).hostname.replace(/^www\./, ''); } catch { return url; }
}

export const bookmarkPayloadSchema = z.object({ url: z.string().url().max(2000) });
export type HistoryItem = { url: string; title: string; at: string };
export const historyPayloadSchema = z.object({ items: z.array(z.object({ url: z.string().max(2000), title: z.string().max(300), at: z.string().max(40) })).max(MAX_HISTORY) });

/** Adds a visit to the front of the history list, de-duplicated by URL, capped. */
export function pushHistory(items: HistoryItem[], url: string, title: string, at: string): HistoryItem[] {
  return [{ url, title, at }, ...items.filter((i) => i.url !== url)].slice(0, MAX_HISTORY);
}
