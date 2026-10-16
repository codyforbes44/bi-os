# Desktop: TV-launcher style home screen

The photo shows a TV-box launcher (shown sideways): a bright gradient wallpaper, clock and date at the top, three large app cards, a row of round shortcut icons, a glowing highlight on the selected item, and a "+" tile to add apps. The Desktop page will be rebuilt to match that layout, upright for the portrait 65-inch screen, using only real pages from the command center.

## Layout (portrait, top to bottom)

```text
+------------------------------------+
| 01:41  Friday, Oct 16     wifi  PC |  clock, date, connection status
|                                    |
|  [ Browser ]  [ Media ]  [ Drive ] |  3 large feature cards
|                                    |
|  (Dash) (Sheets) (Tasks) (System)  |  round shortcuts with labels
|  (Weather) (Mail) (Settings) (Apps)|
|                                    |
|  [ + Add shortcut ]                |  pin any page
+------------------------------------+
```

- Wallpaper: animated blue / violet / magenta / orange gradient like the photo, with a choice of the current dark teal theme in settings.
- Large cards: Browser (replaces Chrome), Media / YouTube player, Drive. Each opens the real page.
- Round shortcuts: Dashboard, Sheets, Task Manager, System Monitoring, Weather, Mail, Calendar, Settings, Apps & Workflows, Windows Replacement.
- Selected item: white outline + slight enlarge, like the "Setting" tile in the photo. Works with mouse, touch, and arrow keys / Enter (TV remote or keyboard).
- "+" tile: pick which pages appear as cards or shortcuts and their order; saved to your account so it persists.
- Status strip: real clock (Chicago time), real date, PC companion online/offline, internet status. Nothing invented — unavailable items show as unavailable.
- Full-screen button stays; navigation keeps the focus timer and music player running.

## Technical details

- Rewrite `DesktopScreen` in `src/components/command/os.tsx` (move to `desktop.tsx` component); route `/os/desktop` unchanged with its own head().
- Launcher items defined in `src/lib/os/launcher.ts` (id, label, route, icon, color, size) with pure helpers for default layout, ordering, and arrow-key focus movement; tests in `launcher.test.ts`.
- Pinned layout saved in `command_entries` (kind `launcher`, owner-only RLS already in place); signed-out shows the default layout.
- Gradient and tile colors added as tokens in `src/styles.css`; sizes scale for 1080x1920 and 2160x3840.
- Verify signed in with Playwright at both portrait sizes, plus keyboard navigation and saving a pinned shortcut.
