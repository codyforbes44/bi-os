# Host-PC session: hardware inventory, live companion, Windows apps list

Cody is on the host PC and will keep the read-only companion running. Three deliverables:

1. The companion also reports a one-time hardware inventory (read-only CIM queries), shown on System Monitoring and recorded in the OS planning docs.
2. A Windows apps & workflows page where Cody records each essential app, its purpose, and whether it is required — feeding the dependency register.
3. Verification that live readings and the process list arrive once the companion runs.

## 1. Companion v2 — sensors + hardware inventory

The generated script (in `SystemScreen`, src/components/command/screens.tsx) keeps its existing 15-second loop (CPU, RAM, disk, network, processes) and adds, on the first successful loop (sent once per run):

- CPU model, core count, Windows edition/version (`Win32_Processor`, `Win32_OperatingSystem`)
- GPU name and driver version (`Win32_VideoController`)
- Total RAM (`Win32_PhysicalMemory`), per-slot capacity
- Physical drives: model, size, interface (`Win32_DiskDrive`)
- Motherboard and BIOS (`Win32_BaseBoard`, `Win32_BIOS`)
- Network adapter name, MAC-less, link speed (`Win32_NetworkAdapter` where physical)
- Displays: resolution, refresh rate (`Win32_VideoController` / `CIM_VideoControllerResolution`)

All values are strings/numbers with hard length and count limits — no serial numbers, no MAC addresses, no software inventories, nothing executed.

## 2. Backend

- New migration `0005_pc_inventory.sql`: `ALTER TABLE public.pc_connections ADD COLUMN inventory jsonb` (service-role only table; no grant changes).
- `src/lib/platform/bridge.ts`: add `inventorySchema` (zod) bounding every field (strings ≤ 120 chars, drives ≤ 8, displays ≤ 4, RAM slots ≤ 16) next to `processListSchema`.
- Telemetry route (src/routes/api/public/telemetry.ts): accept an optional `inventory` object, validate with the new schema, store in `pc_connections.inventory`; readings handling unchanged.

## 3. System Monitoring page

- New "Your PC hardware" section listing the collected inventory (CPU, GPU, RAM, drives, motherboard, network, display, Windows version).
- Empty state stays honest: "Not reported yet — run the latest companion" until the inventory arrives.
- Update the companion setup instructions: re-download replaces the old pairing; keep the window open.
- Show a "Hardware inventory received" tag when the data lands.

## 4. Windows apps & workflows page

- New route `/inventory` (nav under the SYSTEM group, after OS Settings) — owner-only like every page.
- Add-entry form: app name, what you use it for, required/optional toggle, notes; list with edit and delete.
- Saved through `saveEntry` as a new `kind: 'app'` (plain text column — extend the zod enum in services.functions.ts, no DB enum change).
- Empty state explains why: each essential workflow needs a replacement plan before Windows is retired.

## 5. Docs and roadmap

- docs/operating-system/dependencies.md: fill the hardware rows (CPU/GPU/RAM/storage/network/display, Windows edition) from the real inventory once received; move those rows to "inventoried".
- docs/operating-system/README.md: mark the hardware-inventory input as received; keep the essential-workflows input open until the apps list is filled in.
- roadmap.md: check off the hardware-inventory task once data arrives; keep the apps task open until Cody completes the list.

## 6. Verification

- Unit tests: inventory schema bounding (oversized string, too many drives rejected; valid inventory passes) next to the existing rules tests.
- Playwright signed in as Cody: System Monitoring shows the download flow and empty states correctly; /inventory form adds, edits and deletes an entry; page checks at portrait 1080×1920.
- Live check after Cody runs the companion: readings + process list arrive, Task Manager populates, inventory section fills, sensors show in the top bar. If anything fails to arrive, debug from the telemetry route logs before finishing.

## Notes for Cody

- After the update, download the companion again from System Monitoring (the new one also reports hardware) and run:
  `powershell -ExecutionPolicy Bypass -File .\command-center-windows.ps1`
- Keep the window open — readings stop when it closes. The file contains your private pairing token; keep it to yourself.
- Nothing on the PC is controlled or changed: the companion only reads sensor values.
