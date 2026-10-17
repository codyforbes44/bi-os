/** Share link lifetimes in seconds; only these three are offered. */
export const SHARE_EXPIRY = { '1h': 3600, '1d': 86400, '7d': 604800 } as const;
export type ShareExpiry = keyof typeof SHARE_EXPIRY;

/** Every folder path implied by relative file paths, parents before children. */
export function folderPaths(relativePaths: string[]): string[] {
  const set = new Set<string>();
  for (const p of relativePaths) {
    const parts = p.split('/').filter(Boolean).slice(0, -1);
    for (let i = 1; i <= parts.length; i++) set.add(parts.slice(0, i).join('/'));
  }
  return [...set].sort((a, b) => a.split('/').length - b.split('/').length || a.localeCompare(b));
}
export const parentPath = (p: string) => p.split('/').filter(Boolean).slice(0, -1).join('/');
export const baseName = (p: string) => p.split('/').filter(Boolean).at(-1) ?? p;

/** True when a sibling already has this name and identical content. */
export function isDuplicate(name: string, hash: string, siblings: { name: string; content_hash: string | null }[]) {
  return siblings.some((s) => s.name === name && s.content_hash === hash);
}

export async function sha256(file: Blob) {
  const buf = await crypto.subtle.digest('SHA-256', await file.arrayBuffer());
  return Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, '0')).join('');
}
