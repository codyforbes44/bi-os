// Shared time formatting. Every on-screen time goes through here so the saved
// time zone and clock format apply everywhere.
export type ClockFormat = '12h' | '24h';

const DATE_ONLY = /^\d{4}-\d{2}-\d{2}$/;

/** Google all-day events use "YYYY-MM-DD". They are calendar dates, not instants. */
export function isAllDay(value: string): boolean {
  return DATE_ONLY.test(value);
}

/** Day key (YYYY-MM-DD) for a value in the given zone. All-day dates are returned unchanged. */
export function dayKey(value: string | Date, timeZone: string): string {
  if (typeof value === 'string' && isAllDay(value)) return value;
  return new Date(value).toLocaleDateString('en-CA', { timeZone });
}

/** Turn an all-day date into a Date at noon UTC so formatting with timeZone:'UTC' shows the right day. */
function allDayDate(value: string): Date {
  return new Date(`${value}T12:00:00Z`);
}

export function formatClock(now: Date | null | undefined, timeZone: string, format: ClockFormat): string {
  if (!now) return "--:--";
  return now.toLocaleTimeString('en-US', { timeZone, hour: format === '24h' ? '2-digit' : 'numeric', minute: '2-digit', hour12: format === '12h' });
}

export function formatZoneName(now: Date, timeZone: string): string {
  const part = new Intl.DateTimeFormat('en-US', { timeZone, timeZoneName: 'short' }).formatToParts(now).find(p => p.type === 'timeZoneName');
  return part?.value ?? '';
}

export function formatDay(value: string | Date, timeZone: string, style: 'short' | 'long' | 'medium' = 'short'): string {
  const opts: Intl.DateTimeFormatOptions =
    style === 'long' ? { weekday: 'long', month: 'long', day: 'numeric' }
    : style === 'medium' ? { month: 'short', day: 'numeric', year: 'numeric' }
    : { month: 'short', day: 'numeric' };
  if (typeof value === 'string' && isAllDay(value)) return allDayDate(value).toLocaleDateString('en-US', { ...opts, timeZone: 'UTC' });
  return new Date(value).toLocaleDateString('en-US', { ...opts, timeZone });
}

export function formatTime(value: string, timeZone: string, format: ClockFormat): string {
  if (isAllDay(value)) return 'All day';
  return new Date(value).toLocaleTimeString('en-US', { timeZone, hour: format === '24h' ? '2-digit' : 'numeric', minute: '2-digit', hour12: format === '12h' });
}

export function formatDateTime(value: string, timeZone: string, format: ClockFormat): string {
  return `${formatDay(value, timeZone)} · ${formatTime(value, timeZone, format)}`;
}

/** UTC instant for 00:00 today in the given zone. */
export function startOfToday(now: Date, timeZone: string): Date {
  const parts = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false }).formatToParts(now).map(p => [p.type, p.value]));
  const asUtc = Date.UTC(+parts['year']!, +parts['month']! - 1, +parts['day']!, +parts['hour']! % 24, +parts['minute']!, +parts['second']!);
  const offset = asUtc - Math.floor(now.getTime() / 1000) * 1000;
  return new Date(Date.UTC(+parts['year']!, +parts['month']! - 1, +parts['day']!) - offset);
}

export type CalendarEvent = { id: string; title: string; start: string; end: string; location: string; url?: string };

/** Remove repeated entries for the same event and sort by start. */
export function dedupeEvents<T extends CalendarEvent>(events: T[]): T[] {
  const seen = new Set<string>();
  const key = (e: T) => (isAllDay(e.start) ? `${e.start}T00:00:00Z` : new Date(e.start).toISOString());
  return events
    .filter(e => { const k = `${e.id}|${e.start}`; const t = `${e.title}|${e.start}`; if (seen.has(k) || seen.has(t)) return false; seen.add(k); seen.add(t); return true; })
    .sort((a, b) => key(a).localeCompare(key(b)));
}

export const timeZones: string[] = (() => {
  try { return (Intl as unknown as { supportedValuesOf(k: string): string[] }).supportedValuesOf('timeZone'); } catch { return ['America/Chicago', 'America/New_York', 'America/Denver', 'America/Los_Angeles', 'UTC']; }
})();
