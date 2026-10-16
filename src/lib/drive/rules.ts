import { z } from 'zod';
export const MAX_FILE_BYTES = 50 * 1024 * 1024;
export const TRASH_DAYS = 30;
export const DEFAULT_FOLDERS = ['Documents', 'Pictures', 'Music', 'Videos', 'Projects', 'System'] as const;
export const nameSchema = z.string().trim().min(1, 'Name is required').max(255, 'Name is too long')
  .refine(v => !/[\\/\u0000-\u001f]/.test(v), 'Names cannot contain slashes or control characters')
  .refine(v => v !== '.' && v !== '..', 'That name is reserved');
export const fileSizeSchema = z.number().int().min(0).max(MAX_FILE_BYTES, 'Files must be 50 MB or smaller');
export function trashExpired(deletedAt: string | null, now = new Date()) {
  if (!deletedAt) return false;
  return now.getTime() - Date.parse(deletedAt) >= TRASH_DAYS * 86400000;
}
/** True when moving `id` under `targetParent` would place a folder inside itself. */
export function wouldCreateCycle(id: string, targetParent: string | null, parents: Record<string, string | null>) {
  let cur = targetParent; let guard = 0;
  while (cur) { if (cur === id) return true; cur = parents[cur] ?? null; if (++guard > 10000) return true; }
  return false;
}
export function formatBytes(n: number) {
  if (n < 1024) return `${n} B`; const u = ['KB', 'MB', 'GB', 'TB']; let v = n / 1024; let i = 0;
  while (v >= 1024 && i < u.length - 1) { v /= 1024; i++; } return `${v.toFixed(v < 10 ? 1 : 0)} ${u[i]}`;
}
