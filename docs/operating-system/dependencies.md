# Dependency and replacement register

Status values: inventoried, needs inventory, proposed replacement, feasibility pending, implemented, verified, retired. Proposed designs are not implemented capabilities. The code observations below describe the web app, not verified behavior on a new operating system.

| Dependency | Current role / evidence | Proposed independent path | Required replacement evidence | Status |
| --- | --- | --- | --- | --- |
| Windows boot, kernel and system services | Current host identified as Windows 11 Home in project requirements; Intel Core i7-10700, 12 GB DDR4, WD 1 TB HDD, Lenovo 370A, Intel UHD 630, Realtek 8822CE, 4K display (see windows-replacement.md) | New native OS, developed and tested separately | Independent boot and all foundational acceptance gates | Needs inventory |
| PowerShell and Windows CIM | System page generates a companion using Get-CimInstance for CPU, RAM, disk and network | Native read-only sensor service backed by supported drivers | Real readings, freshness handling and denial of control requests | Proposed replacement |
| Existing browser / host web runtime | Current command center is a React/TanStack web app | Port a maintained runtime to the new OS | Rendering, fonts, input, TLS, storage and service flows on the actual OS | Feasibility pending |
| Display and graphics drivers | Required for portrait output; actual GPU/display models unconfirmed | Initial basic display support, then supported native graphics drivers | Correct output resolution/orientation and sustained rendering | Needs inventory |
| Input, storage, network and audio drivers | Required for daily use; devices recorded in windows-replacement.md | Native drivers for a deliberately small hardware target | Device-specific qualification and recovery tests | Needs inventory |
| Windows applications and personal scripts | User’s essential inventory not supplied | Replace, port or explicitly drop each required workflow | Owner-approved workflow checklist for each item | Needs inventory |
| Cloud sign-in and personal-record storage | context.tsx and services.functions.ts use Cloud authentication and command_entries | Independent local identity/storage for desktop basics; retain authenticated optional cloud integrations | Offline save/reload, migration round trip and cloud access denial without a valid session | Proposed replacement |
| Gmail and Google Calendar | Authenticated owner-only server functions call connected services | Keep as optional external services; not Windows dependencies | Real authorized reads/writes in the chosen runtime, with explicit approval for writes | Inventoried |
| Resend | Optional sending service in services.functions.ts | Keep optional; not a Windows dependency | Verified sender and approved delivery test | Inventoried |
| YouTube | Media dock uses embedded video/playlist playback | Retain only if runtime/provider compatibility is established | Actual playback, codecs, account flows and licensing/provider review | Feasibility pending |
| Open-Meteo | Public weather/geocoding service | Keep optional weather; offline unavailable state | Selected-location weather via network and truthful offline behavior | Inventoried |
| AI assistant | Networked assistant endpoint | Keep optional; desktop basics must not depend on it | Authorized responses and unavailable state without network | Inventoried |
| Packaging, updates and recovery | Native mechanism not specified by this project | Signed/verified artifacts, controlled installation and rollback/recovery design | Failed-update recovery and backup restoration | Proposed replacement |

## Per-workflow record template
- Name and purpose:
- Required or optional:
- Windows executable, script or host capability used:
- Data/file formats and peripheral dependencies:
- Candidate replacement or port:
- Licensing/provider constraints:
- Acceptance steps and expected result:
- Migration and rollback path:
- Test evidence and owner acceptance:
- Status:

## Retirement rule
Do not mark a dependency retired based on a mockup or implementation alone. Require repeatable test evidence, preserved personal data and an accepted rollback/recovery path. Removing Windows is the final gate, not the first development step.

| File storage (Windows filesystem / OneDrive) | OS Drive: owner-only cloud folders and files | Replaced by local drive + cloud sync: cloud change log and device cursors live; native local store pending ([spec](./local-drive.md)) |
