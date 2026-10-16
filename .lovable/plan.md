# Full app review: time fixes, reliability and refactor

## What I found (confirmed in the code)

Time problems
- All-day calendar events (e.g. birthdays, "When we met…") are read as midnight UTC, so in Chicago they display on the previous day at 7:00 PM. This also explains events looking "duplicated" across days.
- The clock trusts the device's own clock. If the PC or phone clock is off, every time on screen is off, with no warning.
- The focus timer counts down by subtracting 1 every second. When the screen sleeps or the tab is in the background, it slows down and drifts.
- The top bar shows "--:--" before the page finishes loading, then jumps.
- Times are formatted in ~12 different places with slightly different rules (24h in the top bar, 12h elsewhere; Gmail dates ignore the saved time zone).
- Changing the time zone in Settings is a free-text box; easy to mistype.

Code health
- Most screens are written as single, very long lines, making bugs hard to spot and fix.
- Many `any` types around calendar, mail and devices hide mistakes.
- The calendar only shows events from "now" onward, so today's earlier events disappear from the agenda.

## What I'll do

1. One shared time module used everywhere: format clock, date, event time and "all-day" consistently in the saved time zone; all-day events shown as "All day" on the correct date.
2. Server time sync: on load and every 10 minutes, compare device time with server time; correct the displayed clock by the difference and show a small notice if the device is off by more than 1 minute.
3. Clock ticks aligned to the start of each second (no skipped/doubled seconds); first render shows the server time instead of "--:--".
4. Focus timer based on an end time, so it stays exact through sleep and background tabs, and survives page reloads.
5. Calendar reads from the start of today (in your time zone), removes duplicate event entries, and sorts correctly.
6. Time zone setting becomes a searchable list of real zones (auto-filled when you pick a city).
7. One clock format choice (12h / 24h) in Settings, applied everywhere.
8. Refactor the command screens into readable, typed files (shell, dashboard, overview, calendar, communications, drive, OS screens) with no behavior changes beyond the fixes above.
9. Experience polish: clear loading and "unavailable" states per card, readable sizes on the 65-inch portrait display and on phones.
10. Tests for the time rules: all-day date, offset correction, timer end-time, duplicate removal.

Then I'll check every page signed in, at 1080×1920, 2160×3840 and phone size.

## Technical details
- New `src/lib/time/` (format.ts, clock.ts, tests); `getServerTime` server function returns `Date.now()`; offset stored in context, `now = Date.now() + offset`.
- All-day: parse `YYYY-MM-DD` as a calendar date, never via `new Date(str)`.
- Focus state: `{ endsAt | remainingMs, running }` in localStorage, read in useEffect.
- Calendar query: `timeMin` = start of today in saved zone; dedupe by `id` + `start`.
- Split `screens.tsx`/`overview.tsx`/`os.tsx`/`shell.tsx` into per-screen files; replace `any` with zod-inferred types for events, mail, devices.
- Settings schema gains `clockFormat: '12h' | '24h'` (default 12h) via the shared settings schema.
