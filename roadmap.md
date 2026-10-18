# Command center
- [x] Create approved Features, Devices, About and Contact share images; matching on-page images and absolute sharing tags verified at phone/computer sizes, nine tests passed. Publish to make them live.
- [ ] Remaining share-image finding covers private workspace routes too — no suitable public imagery to reuse, and approval covered four public pages only; leave composite finding unresolved rather than expose private data or add unrelated images.
- [ ] Homepage Google indexing — verified discovered/not indexed through Cody's Search Console; sitemap downloaded with zero errors and homepage links/canonical already correct. Awaiting Google's crawl; indexing requests require direct Search Console access.
- [x] Correct SEO heading hierarchy on Contact, Features and Devices and replace generic share descriptions on nine workspace pages; verified unique rendered metadata on all 28 content routes and heading hierarchy at computer/phone sizes. Live changes require publishing.
- [x] Finish Google Search Console: published and confirmed verification tag, verified os.3bi.io with owner access, added root property and submitted existing sitemap; Google downloaded all five submitted URLs with zero errors or warnings.
- [x] Audit and update official parent-brand contacts, support channels, legal links and page metadata; preserve private owner access. Verified call/SMS/email links, company schema, phone layout, BookMe production response and 12 tests. No local legal pages, SMS disclosures or support notification senders exist; external policies on 3bi.io remain outside this project.
- [x] Fix PDF reader server bundling failure with a compiled client-only boundary; automatic compilation passed, 11 regression tests passed, and a real PDF rendered through its worker in Chromium.
- [x] Add Android foreground phone readings; signed-in browser test verified save, stop, reload and PC Chat answer. Actual Android sensor check awaits Cody’s phone; publish before phone use.
- [x] Exclude separate SystemJS and polyfill entries from the app startup manifest; regression tests cover both output formats.
- [x] Repair LG startup package and add legacy-browser styling and scripts; automated startup and compatibility checks pass.
- [ ] Publish TV compatibility changes, reinstall v4 package, and verify LG launch/sign-in — waiting for publishing and Cody's TV check.
- [x] Document the new-OS first-release specification, dependency register and local-service contract in docs/operating-system/.
- [ ] Finalize native OS hardware target — hardware inventory is now auto-collected by the companion (System Monitoring shows it once it runs); record the real specs from Cody's PC.
- [x] Add Apps & Workflows page (/inventory) so Cody records each essential Windows app, its purpose and whether it is required — list still to be filled in by Cody.
- [x] Add location, email, calendar and playlist source settings; wire weather, clock, inbox, sending defaults, calendar and persistent playlist playback; validate rules and editing controls.
- [x] Verify source saving and reload as owner
- [x] Build nine portrait screens and persistent controls.
- [x] Owner-only service access and saved tasks, contacts, projects, settings, focus sessions.
- [x] Link Gmail, Calendar, Resend and verify harmless provider reads.
- [x] Durant weather, YouTube link queue and persistent embedded player.
- [x] AI assistant with actual workspace context; gateway answer verified.
- [x] Windows telemetry receiver and downloadable read-only companion.
- [x] Navigation, timer continuity, unauthenticated endpoint checks, portrait checks, and rules tests.
- [x] OS Drive: private folder tree and file storage.
- [x] Verify signed-in saved-data and service flows
- [x] Verify email sending (Gmail) and Calendar writes
- [ ] Verify YouTube playback with Cody’s chosen video — waiting for owner sign-in and a video link.
- [x] Verify hardware readings (real PC)
- [x] Run companion v2 on the PC
- [ ] Assess private YouTube playlists — waiting for authorization scope approval; not connected.

- [x] Dashboard, Desktop, Task Manager, OS Settings, Drive sync log
- [ ] Native local drive (blocked: separate OS project)
- [x] Process list from the PC

- Sheets page: Excel/CSV open from Drive or device, edit, save back to Drive (done, verified end-to-end)

# Production release (plan 2026-10-16)
- [x] Security scan clean; PC receiver rate-limited and size-capped
- [x] Offline screen for the installed phone app
- [x] Shared owner check (with tests)
- [x] Split large screen files (loose types remain in places)
- [x] Calendar repeats fixed (yearly events expanded for decades; now next 12 months)
- [x] Per-card retry states (Dashboard cards)
- [x] Polish + signed-in checks at 1080x1920, 2160x3840, phone
- [x] Remove password sign-in (Google only)
- [x] Test email + calendar event

# Finish production release (plan 2026-10-16, part 2)
- [x] Show live memory usage to one decimal place and real installed memory capacity on PC Status; retain five-second refresh and memory trend.
- [x] Repair companion download endpoint to use the published site rather than the access-gated preview
- [ ] Confirm companion starts with Windows — waiting: Cody installs the corrected download and readings arrive after a restart
- [x] PC Status page with live tiles and 10-minute trend
- [x] Two-way PC messages (Send to PC, Windows pop-up with reply) and automatic PC alerts — waiting: new companion on the PC to deliver them
- [x] On-screen keyboard for the TV remote in PC Chat — waiting: Cody tries the real remote
- [x] PC Chat phone layout
- [x] Test calendar event deleted; second email service removed from Settings
- [ ] Publish to os.3bi.io — waiting: Cody presses Publish
- [x] Proton Drive replacement (folder import, share links)
- [ ] YouTube private playlists; native OS (separate project)

- [x] Add TV Drive viewer with remote playback controls and PDF, text, Word text and spreadsheet reading; signed-in browser upload/open/Back checks passed. Publishing and actual LG codec/remote checks await Cody.

# 3BI OS (plan 2026-10-18)
- [x] 3BI Suite page and Desktop shortcut for Mail, Calendar, Drive, Meets, Maps
- [ ] Deep 3BI connections (bookings, Drive sync, Meets join) — waiting: 3BI app access/API details from Cody
- [x] Public website: marketing home, features, devices, about, contact, footer with 3bi.io Privacy/Terms; Overview moved to /home
- [x] Full-app phone review: named menu buttons for screen readers, fixed Settings load glitch, Desktop title
