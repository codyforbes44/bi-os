# Windows Replacement Plan

Built from your PC's real hardware report and the apps it is running now. Your Apps & Workflows list is empty, so the plan fills it from running apps. You review each entry and can change it.

## 1. Fill Apps & Workflows from running apps
A one-time "Import from my PC" button on the Apps & Workflows page adds the user apps found in your live process list. Windows' own background parts (svchost, dwm, etc.) are filtered out. Imported apps start as "Needs review". Running it twice doesn't create duplicates.

Detected apps and the proposed replacement for each:

| Windows app | Purpose (to confirm) | Proposed replacement on the new OS | Readiness |
|---|---|---|---|
| Chrome | Web browsing, this command center | Built-in web runtime (Chromium-based engine, see first-release limits) | Planned — needs web runtime port |
| VS Code (Code) | Coding | Web-based editor (code-server / VS Code web) in the web runtime | Needs evaluation |
| Codex, ChatGPT, Copilot runtime | AI assistants | Web versions in the browser runtime + command center AI | Available on web |
| Slack | Team chat | Slack web app | Available on web |
| ProtonDrive | Cloud files | OS Drive (built) + Proton Drive web for existing files | Partly built |
| OneDrive | Microsoft cloud files | Move files into OS Drive, then retire | Migration step |
| ProtonVPN | VPN | WireGuard-based VPN in the native network stack (Proton supports WireGuard configs) | Needs native networking |
| Explorer | Files and desktop | OS Desktop + Drive pages (built) | Partly built |
| PowerShell / Terminal | Command line, companion | Native shell in the new OS; companion replaced by native bridge | Needs native OS |
| Phone Link, Cross-device | Phone connection | Command center PWA on your phone (built) | Mostly covered |
| Remote Desktop / Chrome Remote (remoting_host) | Remote access | Native remote access service | Needs native OS |
| Meta Quest Link (OVR, Mixed Reality) | VR headset | No replacement planned — keep Windows for VR or drop | Blocker / out of scope |
| Logitech lighting, Lenovo, Intel graphics, Realtek audio utilities | Hardware helpers | Native drivers for your exact hardware | Needs drivers |
| Defender, Security Health | Security | Native permission model, signed updates, firewall | Needs native OS |

## 2. Hardware target (from your report)
Intel Core i7-10700 (8 cores), 12 GB DDR4 (8+4 GB @ 2933), WD 1 TB hard drive, Lenovo 370A board / BIOS O4HKT31A, Intel UHD 630 graphics, Realtek 8822CE Wi-Fi, 4K display, Windows 11 Home 26300. Each part gets a driver row (graphics, storage, Wi-Fi, audio, USB/input, display) with a readiness status. Flagged risks: 12 GB of memory is tight for a browser-based OS; the hard drive is slow — an SSD upgrade is recommended before testing on the real PC.

## 3. Windows Replacement page (SYSTEM menu)
New page showing:
- Overall readiness: how many apps and hardware parts are covered.
- Each app: Windows app, replacement, status (Covered / Planned / Needs evaluation / Blocker), required or optional — editable, saved with your app list.
- Hardware rows from the live report with driver status.
- Retirement gate: Windows can be retired only when every required app and every hardware part is Covered. Blockers (like VR) are shown clearly.

Statuses come only from your saved records; nothing is invented.

## 4. Written plan
docs/operating-system/windows-replacement.md with the same mapping, hardware table, migration order (files → web apps → networking/VPN → drivers → retire Windows), and blockers. dependencies.md gets the real hardware rows filled in.

## Technical details
- App records stay in command_entries kind 'app'; payload gains replacement, status, source ('detected'|'manual'). Validation in a shared schema with a small test (status enum, dedupe by name on import).
- Import uses the owner-gated readCommand process list; a filter list excludes Windows system processes. Replacement suggestions come from a static catalog in src/lib/platform/replacements.ts with a test.
- Readiness summary is a pure function (tested): retire allowed only when all required items are Covered.
- New route /os/replacement inside the shared shell, with head metadata; nav entry under SYSTEM.
