# Production release review

## Where the app stands (confirmed)
- Build is clean; 57+ rule checks pass.
- Screens are dense: one screen file is ~30 KB and 40 lines are over 400 characters, making bugs easy to hide.
- Loose typing (`any`) remains in Drive, mail/calendar and OS code.
- Known open items: duplicate calendar entries (unconfirmed cause), email/calendar sending never tested, password sign-in still enabled for the test account, no offline support.

## Plan (in order, each with a pass/fail gate)

1. Security and access
   - Run the full security scan and fix every finding; confirm every table and the Drive storage are owner-only.
   - Remove the temporary password sign-in; Google sign-in only. Confirm sign-up stays closed.
   - Rate-limit the PC telemetry receiver and the location search; rotate the PC pairing token on demand.
   - Gate: zero open security findings; signed-out visitor sees no private data on any page.

2. Reliability
   - Each card fails on its own with a clear "unavailable" message and a Retry button; one broken service never blanks a page.
   - Page-level error and "not found" screens with a way back.
   - Saving shows confirmation or a clear error everywhere (Drive, Sheets, Browser, Apps, Settings).
   - Diagnose the duplicate calendar events against the real calendar data, then fix.
   - Gate: forced failure of each service leaves the rest working.

3. Code quality (no visible behavior change)
   - Split the large screen files into one file per page with readable formatting.
   - Replace loose types with checked shapes for mail, events, Drive items and PC data.
   - Move repeated owner checks into one shared helper.
   - Gate: no `any` in screens or server code; all checks pass.

4. Experience and design polish
   - Consistent spacing, type sizes and empty states across all pages.
   - Readable at 1080x1920, 2160x3840 (65-inch) and phone size; touch targets large enough on phones.
   - Keyboard/remote navigation and visible focus on every page, not just Desktop; screen-reader labels on icon buttons.
   - Gate: screenshots of every page at all three sizes, signed in, reviewed.

5. Speed
   - Load heavy tools (Sheets, Browser) only when opened; cache service reads briefly so switching pages is instant.
   - Gate: first screen loads quickly on the phone; no repeated identical requests.

6. Phone app (PWA)
   - Add a basic offline screen so the installed app opens without internet and shows "Offline" instead of an error. Keep the current update pill.
   - Gate: installed app opens in airplane mode.

7. Release checks
   - Signed-in end-to-end run of every page; page titles/descriptions verified.
   - Your approval needed for: one test email and one test calendar event.
   - Update roadmap and docs, then publish to os.3bi.io.

## Out of scope
Native OS, local drive and drivers stay in the separate OS project.

## Technical details
- Shared `requireOwner(context)` helper used by all server functions; zod schemas in `src/lib/command/types.ts`.
- Per-card React error boundaries + route `errorComponent`/`notFoundComponent`.
- TanStack Query `staleTime` for readCommand; `React.lazy` for SheetJS screens.
- Minimal service worker serving an offline fallback only (no app-shell caching, preserving version polling).
- Telemetry rate limit stored per pairing row (last-accept timestamp) since workers are stateless.
