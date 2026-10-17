# Portrait-first refactor across devices

Goal: one Command Center that looks deliberate on its main screen — the 65" TV stood vertically (portrait) — and still works well on your Android phone (also portrait), the PC browser, and the TV app in rotated mode. Portrait is the design priority; landscape becomes the fallback.

## What changes for you

1. **Portrait screen profiles.** The app detects four setups and lays out for each:
   - Wall TV portrait (65", viewed from across the room) — primary
   - Phone portrait (Android, held in hand)
   - TV landscape/rotated-in-app (LG browser with the 90°/270° setting)
   - Desktop browser (fallback)
2. **Readable from across the room.** On the wall TV, text, tiles and focus outlines get a minimum size so nothing is too small to read at a distance. Phones currently get some text as small as 6–9 px; that will be raised to a readable minimum (about 12 px).
3. **Portrait page structure.** Every page uses the same top-to-bottom order: status bar on top, page title, main content stacked in full-width bands, media/player dock at the bottom. Side-by-side columns are kept only where the portrait screen is wide enough to hold them.
4. **Navigation that fits portrait.** On the TV portrait screen and phones, the left menu becomes a bottom/top bar of large icons so content keeps the full width; on desktop the side menu stays.
5. **Page-by-page pass.** Desktop launcher, Dashboard/Overview, Calendar, Mail, Media, Drive (and file viewer), Sheets, PC Chat (with keyboard), PC Status / TV Monitor, Apps & Workflows, Settings, Assistant, Contacts, Analytics, Browser. Each one is checked in portrait at TV and phone size and fixed for overflow, cut-off text, cramped buttons and remote-control focus order (up/down follows the stacked order).
6. **Rotation polish.** When the in-app 90°/270° rotation is on, the app uses the portrait profile automatically, so the LG TV shows the same portrait layout as an HDMI-rotated display.

Nothing about your data, accounts, PC companion, Drive storage or TV app package changes.

## How it will be checked

Screenshots of every page at these sizes, signed in with real data:
- 2160×3840 and 1080×1920 (wall TV portrait)
- 412×915 (Android phone)
- 1920×1080 with 90° rotation on (LG app)
- 1440×900 (desktop)

Plus remote-key walkthroughs (arrows/OK/Back/channels) on the Desktop launcher, Drive viewer and PC Chat keyboard. Existing tests must still pass. Real LG and phone checks remain yours after publishing.

## Technical details

- Replace the current width-only breakpoints (850/600/1800 px, tiny fixed font sizes) in `src/styles.css` with a token system: `--ui-scale`, spacing and type scale set per profile via `html[data-profile="tv-portrait|phone|tv-rotated|desktop"]` plus `@media (orientation: portrait)` and aspect-ratio queries; type uses `clamp()` with floors.
- Profile detection in a small module next to `src/lib/platform/bridge.ts` (reads viewport, orientation, `data-tv`, and the rotation setting), applied once in the shell; rotation computes the profile from the rotated dimensions.
- Split the large minified CSS into readable per-area sections (shell, overview, drive, chat, monitor, launcher) without changing class names, so components don't need mass rewrites.
- Shell (`shell.tsx`): rail → bottom icon bar for portrait TV/phone; keep YouTube player and focus timer persistent (shared root provider rule).
- Remote focus order (`remote.tsx`, launcher) follows the stacked portrait grid.
- Add a test for profile detection rules (e.g. 1080×1920 → tv-portrait, 412×915 → phone, 1920×1080 + 90° → tv-rotated).
- Record the profile/token rule in AGENTS.md.
