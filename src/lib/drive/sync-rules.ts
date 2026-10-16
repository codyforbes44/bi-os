/** Name for the local copy when both a device and the cloud changed the same file. */
export function conflictName(name: string, device: string, date: Date) {
  const day = date.toISOString().slice(0, 10);
  const dot = name.lastIndexOf('.');
  const base = dot > 0 ? name.slice(0, dot) : name;
  const ext = dot > 0 ? name.slice(dot) : '';
  return `${base} (conflict, ${device.replace(/[\\/]/g, '-').slice(0, 40)}, ${day})${ext}`;
}
export function usageSummary(items: Array<{ type: string; size_bytes: number; deleted_at: string | null; created_at: string; name: string; id: string }>) {
  const live = items.filter(i => !i.deleted_at); const trash = items.filter(i => i.deleted_at);
  const files = live.filter(i => i.type === 'file');
  return {
    usedBytes: files.reduce((s, i) => s + Number(i.size_bytes), 0),
    trashBytes: trash.filter(i => i.type === 'file').reduce((s, i) => s + Number(i.size_bytes), 0),
    files: files.length, folders: live.filter(i => i.type === 'folder').length,
    recent: [...files].sort((a, b) => b.created_at.localeCompare(a.created_at)).slice(0, 5).map(i => ({ id: i.id, name: i.name, size: Number(i.size_bytes), created_at: i.created_at })),
  };
}
