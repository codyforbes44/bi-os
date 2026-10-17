export type ViewerKind = 'video' | 'audio' | 'image' | 'pdf' | 'text' | 'word' | 'sheet' | 'unsupported';

/** Filename fallback matters for folder imports with no browser-supplied MIME type. */
export function viewerKind(name: string, mime = ''): ViewerKind {
  if (/\.(xlsx|xls|csv)$/i.test(name)) return 'sheet';
  if (/\.docx$/i.test(name)) return 'word';
  if (mime === 'application/pdf' || /\.pdf$/i.test(name)) return 'pdf';
  if (mime.startsWith('video/') || /\.(mp4|m4v|webm|mov|mkv)$/i.test(name)) return 'video';
  if (mime.startsWith('audio/') || /\.(mp3|m4a|wav|ogg|flac|aac)$/i.test(name)) return 'audio';
  if (mime.startsWith('image/') || /\.(png|jpe?g|gif|webp|bmp)$/i.test(name)) return 'image';
  if (mime.startsWith('text/') || mime === 'application/json' || /\.(txt|md|log|json)$/i.test(name)) return 'text';
  return 'unsupported';
}

export function seekPosition(current: number, delta: number, duration: number): number {
  return Math.max(0, Math.min(Number.isFinite(duration) ? duration : current + Math.max(delta, 0), current + delta));
}