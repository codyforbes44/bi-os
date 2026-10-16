# Personal Command Center

## Goal
Build a usable command center for your vertically oriented 65-inch Windows 11 Home display, using all 14 images as visual references and your real services rather than invented live information.

## Design
- Follow the references’ near-black background, dark raised panels, thin borders, bright teal/mint highlights, white headings, and restrained blue, amber, and violet status accents.
- Use clean sans-serif typography, compact navigation down the left, a persistent status strip across the top, and a persistent media player along the bottom.
- Fill the actual screen with the application—not a picture of a monitor, a bezel, or a photographed room.
- Optimize the layout for a tall 9:16 screen, with adjustable density and text size. Support both 1080 × 1920 and 2160 × 3840 portrait displays without requiring a resolution decision now.
- Preserve the references’ information density while replacing their garbled labels and impossible dates with clear labels and accurate information.

## Screens
1. **Overview / Project Requests:** unread email, upcoming events, personal projects, task progress, featured contact, recent activity, and a focus timer.
2. **Calendar & Tasks:** Google Calendar events, month navigation, daily agenda, saved personal tasks, recurring tasks, deadlines, and time blocks.
3. **Communications:** Gmail inbox, search, thread reading, drafts, and sending with explicit confirmation; Resend as a separate sending service rather than an inbox.
4. **Media:** YouTube video/link playback, a queue, saved collections, and a player that remains available while navigating. Respect YouTube’s required visible player and playback rules; do not extract audio or promise autoplay.
5. **Analytics & Insights:** charts calculated from available calendar, email, project, and focus-session data. Do not invent sales conversion or revenue figures.
6. **Contacts & CRM:** saved personal contacts and project associations, search, notes, and activity history. Google Contacts synchronization is a separate integration to assess, not assumed from Google developer access.
7. **System Monitoring:** CPU, RAM, disk, network, and any available hardware readings supplied by a Windows companion connection; show disconnected/unavailable states until actual readings arrive.
8. **AI Assistant:** summarize selected emails, events, tasks, and projects; help draft replies and reports. Require confirmation before sending messages or changing external information.
9. **Settings:** account access, service connection status, display density, text size, notification preferences, focus settings, and Windows connection status.

## Real services and privacy
- This is a **single-owner application**. Protect personal emails, events, contacts, and service actions with sign-in and owner-only access; do not offer unrestricted public registration.
- Enable Lovable Cloud for sign-in, saved tasks/projects/contacts, preferences, focus history, and server-side service access.
- Existing accessible Gmail, Google Calendar, and Resend connections were found, but they are **not yet linked to this project**. After approval, open their connection cards so you can choose the accounts, then verify access and permissions with harmless reads.
- Use Google Calendar for event reading and editing, Gmail for communications, and Resend for explicitly requested outgoing email using an authorized sender.
- Start YouTube with real video links and supported embedded playback. Assess the documented API and authorization requirements before adding private playlists or account information. If a separate credential or custom authorization is needed, explain it and obtain approval before implementing that path.
- Google developer account access does not automatically authorize every Google product. Add only the services and permissions needed for these screens; additional APIs can be added later without redesigning the command center.
- Show local time in **America/Chicago** and real weather for **Durant, Oklahoma**, with temperatures in Fahrenheit, source/update status, and a clear unavailable state if retrieval fails.
- Never label sample figures as live. Empty accounts should produce useful empty states, not fabricated messages or contacts.

## Windows monitoring boundary
A browser application cannot directly inspect arbitrary Windows processes, GPU sensors, fan speeds, or system controls. Plan a small Windows-compatible companion that sends authenticated, read-only telemetry to the command center.

Build the receiving connection and monitoring screen, plus companion setup instructions and the necessary source/script. Actual hardware verification requires installation and execution on your Windows PC. Mark unsupported sensors unavailable; do not add remote shutdown, process termination, or other PC control actions.

## Technical approach
- Replace the current home-page placeholder with the overview and give each of the nine sections its own TanStack route.
- Share navigation, the status strip, media state, and focus-timer state across pages so they survive navigation.
- Define the palette and panel styling through semantic tokens in the global stylesheet and use the existing design-system controls.
- Keep credentials and provider requests on the server. Enforce owner-only access before reading service information or performing actions.
- Use migrations for persistent app information and access policies; use provider data as the source of truth for email and calendar information.
- Read the relevant runtime, service, AI, and security guides before implementing each integration. Preserve provider error messages and handle failed connections explicitly.
- Use actual authorized account imagery and video thumbnails where available; the 14 reference photographs remain design references, not embedded app screens.
- Add unique page titles and descriptions for every content page.

## Delivery and checks
1. Build the shared portrait layout and all nine screens.
2. Enable owner access and persistent personal information.
3. Link and verify Gmail, Calendar, and Resend; implement their real workflows.
4. Add weather, supported YouTube playback, calculated insights, and the AI assistant.
5. Implement Windows telemetry reception and companion setup, clearly separating locally unverified hardware readings.
6. Test portrait layouts at both display resolutions and smaller previews. Verify navigation, task persistence, timers, calendar edits, email drafts, and media continuity.
7. Exercise connected read flows with real authorized information. Test external writes only with your explicit approval, and report any missing permission, credential, sender setup, or Windows installation that prevents verification.

**Not included:** connecting every Google API, unrequested third-party services, automatic external sends, or publishing the app without your request.