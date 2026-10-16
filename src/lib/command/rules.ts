export const TIME_ZONE = 'America/Chicago';
export const WEATHER_LOCATION = { latitude: 33.994, longitude: -96.3708, temperature_unit: 'fahrenheit' };
export function youtubeId(value: string): string | null {
  try { const url = new URL(value); if (!['youtube.com','www.youtube.com','m.youtube.com','youtu.be'].includes(url.hostname)) return null; const id = url.hostname === 'youtu.be' ? url.pathname.slice(1) : url.searchParams.get('v') || url.pathname.match(/^\/(?:shorts|embed)\/([^/]+)/)?.[1]; return id && /^[a-zA-Z0-9_-]{11}$/.test(id) ? id : null; } catch { return null; }
}
export function telemetryIsFresh(updated: string | null, now = Date.now()) { return !!updated && now - Date.parse(updated) < 120000; }
