# Finish the portrait pass and ship to production

## Steps

1. **Sign the preview in as you** (codyforbes@gmail.com) so every check uses your real data.
2. **Page-by-page screenshots** of all pages — Desktop launcher, Dashboard, Overview, Calendar, Communications, Media, Drive (plus file viewer), Sheets, Browser, Analytics, Contacts, System, Assistant, Settings, PC Status, PC Chat (with keyboard), TV Monitor, Apps & Workflows / Inventory, Windows Replacement — at five sizes:
   - 2160×3840 (4K portrait TV)
   - 1080×1920 (portrait TV)
   - 412×915 (Android phone)
   - 1920×1080 with 90° rotation (LG app)
   - 1440×900 (desktop)
3. **Fix what the screenshots show**, using rules for each screen size: text that overflows or gets cut off, cramped buttons, columns that should stack in portrait, text that's too small on phone or TV, the player bar or bottom menu covering content, and the PC Chat keyboard or Drive viewer not fitting.
4. **Remote walkthroughs** (arrows, OK, Back, number/channel keys) on the Desktop launcher, Drive viewer and PC Chat keyboard at TV sizes. Fix the focus order wherever up/down doesn't follow the stacked layout.
5. **Release checks:** all tests, typecheck and build pass; a fresh security scan with any critical findings fixed; a unique title and description for every page.
6. **Publish os.3bi.io.** The TV app opens the live site, so it doesn't need reinstalling.
7. **Your device check** (only you can do this): open Command Center on the TV and your phone after publishing, and send photos of any page that looks cramped or cut off.

## Technical details

- Screenshots via Playwright with the minted owner session; rotation is simulated by setting `command.rotation` in localStorage.
- All fixes go in the profile-scoped rules at the end of `src/styles.css` (`html[data-profile=...]`); a component changes only where the markup blocks stacking or focus order.
- Test rows created during verification are deleted afterward.
