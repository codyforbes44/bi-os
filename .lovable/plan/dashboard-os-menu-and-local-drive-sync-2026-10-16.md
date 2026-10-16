# Dashboard, OS menu, and local Drive sync

## 1. Dashboard screen (buildable now)
New **Dashboard** page in the left menu, placed first, with four summary cards from your real data:
- **Weather**: current conditions and today's high/low for your saved location.
- **Calendar**: the next 5 events from your saved calendar, plus a count for today.
- **Gmail**: unread count and the 5 most recent messages from your saved label.
- **Drive**: space used out of your total, file and folder counts, 5 most recent uploads, Trash size.
Each card opens its full page. Signed out shows a sign-in prompt; a disconnected service shows "unavailable", never made-up numbers.

## 2. OS menu: Desktop, Task Manager, OS Settings
A new **System** group in the left menu with three items. Each works through one shared "system bridge" that asks whatever device is running the command center what it can do.

- **Desktop**: a full-screen portrait home screen sized for the 65-inch display (1080x1920 and 2160x3840): clock, weather, app tiles for every command-center page, recent Drive files, and an "Open on display" button that enters full screen. Works today in the browser.
- **Task Manager**: lists running apps/processes with CPU and memory.
  - On Windows today: read-only list from the existing companion (it gains a process list). No "end task" — the companion stays read-only, as agreed.
  - On the new OS later: the same screen, with "end task" enabled by the native system's own permission check.
- **OS Settings**: display, power, network, sound, and updates sections. Shows real values where the device reports them; each control is marked "Requires the new OS" until the native system provides it. Separate from the existing Settings page (which keeps your location, email, calendar, playlist sources).

Honest limit: a website cannot control Windows or act as an operating system. These screens become fully functional only once the native OS (separate project) implements the bridge.

## 3. Local drive on the new OS, synced with cloud Drive
- **Cloud side (built now)**: sync support in the Drive — a change log of every create/rename/move/delete/restore, a "changes since" lookup, and a device registration so each machine has its own sync identity. Your current Drive behavior doesn't change.
- **Native side (written as a spec, built in the OS project)**: the local drive keeps a full copy on disk, works offline, and syncs both ways when online. Conflict rule: if both sides changed a file, keep both and rename the local copy "(conflict, device, date)". Deletes go to Trash on both sides.
- Added to the OS docs: local drive spec and a sync section in the system contract; the dependency list marks "cloud storage" as replaced by local drive + cloud sync.

## Out of scope
- Building the kernel, file system, or native drivers here (separate native project).
- Any control of Windows from the web app.

## Technical details
- Route `src/routes/dashboard.tsx`; a `getDashboardSummary` owner-only server function combining existing weather/Gmail/Calendar reads with a Drive usage query. Overview stays at `/`.
- Routes `/os/desktop`, `/os/tasks`, `/os/settings`, all in the shared shell. `src/lib/platform/bridge.ts` defines a typed capability interface (from platform-contract.md) with adapters: `web` (fullscreen and display info only), `windows-companion` (read-only telemetry + processes), `native` (future). Unsupported capabilities return `unsupported`, rendered as such.
- Telemetry endpoint accepts an optional bounded `processes` array (max 200, name/pid/cpu/memory validated); companion script updated to send it. Stored with the latest PC reading.
- Migration: `drive_changes` (id, user_id, item_id, op, version, created_at; owner-only RLS, insert via trigger on drive_items) and `drive_devices` (user_id, device_id, name, last_cursor). Add `version` and `content_hash` to drive_items. Server functions: `registerDevice`, `listChangesSince(cursor)`, `ackCursor`.
- Docs: `docs/operating-system/local-drive.md`; update platform-contract.md (files.sync, tasks, display capabilities) and dependencies.md.
- Tests: change-log trigger on rename/move/delete, conflict naming rule, process payload bounds.
