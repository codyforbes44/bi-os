# 3BI OS: the operating system for the 3BI suite

## What 3bi.io is today
A business suite on your own domain: Mail (inbox.3bi.io), Calendar and bookings, Drive (5 GB files), Meets (guest-link video, recordings to Drive), and Maps (Mapbox, live traffic). It uses one account, works with AI only after your approval, shows no ads, and installs on phone and desktop.

## Vision
Command Center (os.3bi.io) becomes **3BI OS**, a single environment for the TV, PC, phone, and later native hardware. The five 3BI apps become system apps, and the Desktop, remote, PC companion, and assistant connect them. The built-in Gmail, Google Calendar, and OS Drive features will stay until each 3BI app replaces them.

## Phase 1: Identity and brand
- Use one 3BI account for every device, replacing the separate owner check over time. Keep the owner-only rule until 3BI accounts support roles.
- Apply 3BI branding consistently across the app, TV package, phone install, and companion.
- Add a system-wide Launcher entry for each 3BI app. Each opens in the shared window and keeps the timer and player running.

## Phase 2: Five 3BI apps as system apps
- **Mail:** a unified inbox for domain aliases (hello@, sales@). Include remote-friendly reading, approved AI reply drafts, and fallback to the existing Gmail.
- **Calendar:** show 3BI bookings next to Google events on the Dashboard, Calendar, and TV. Add booking-page links and a "next appointment" card.
- **Drive:** one file system. OS Drive syncs with 3BI Drive, or migrates into it. Keep the TV viewer, Sheets, Proton import, and share links.
- **Meets:** join from the TV or PC with one button, show upcoming calls on the Desktop, and save recordings to Drive.
- **Maps:** show directions for the next in-person booking and a traffic/ETA card. Send routes to the phone.
- Show cross-app flows in an "Activity" timeline: booking leads to Meets link, Drive files, directions, and Mail follow-up.

## Phase 3: System intelligence
- An approval-first assistant across all five apps and PC/phone data. It shows each proposed action and waits for approval, matching 3BI's AI policy.
- Unified search across Mail, Calendar, Drive, contacts, and apps.
- Notifications centre: bookings, mail, PC alerts, phone battery, with TV-friendly toasts.

## Phase 4: Devices
- TV (LG): 3BI-branded package with requiredACG, plus remote navigation of every 3BI app.
- PC: companion upgraded to "3BI Agent" (telemetry, approved actions, local Drive folder sync).
- Phone: installable app with phone readings, Maps hand-off, and Meets join.
- Offline mode: cached Calendar, Drive files, and recent Mail.

## Phase 5: Production quality
- Security review per app, rate limits, audit log of AI and PC actions.
- Real-data tests for each cross-app rule. Signed-in checks at TV, PC portrait, and phone sizes.
- Status page and update channel shared by the website, TV package, and companion.

## Phase 6: Native 3BI OS (separate project)
This continues the existing native OS roadmap. It defines a device interface, runs the 3BI system apps on a ported web runtime, and replaces Windows dependencies one by one. It is not built in this app.

## First step after approval
Confirm how the app can connect to 3BI Mail, Calendar, Drive, Meets, and Maps: APIs, shared login, or opening inside the shared window. Build the Phase 1 Launcher entries and branding. Connect Calendar and Drive first because they replace existing features most directly.

## Technical notes
- Integration method depends on whether 3BI exposes APIs or OAuth. If it doesn't, apps open in the shared window and deep integration waits for APIs.
- Private 3BI calls go through authenticated server functions with an owner check. Tokens are stored as secrets.
- Keep the existing project rules for the device interface, channels, Drive storage, and companion whitelist.
