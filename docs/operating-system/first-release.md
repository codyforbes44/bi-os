# First usable release specification

## Purpose
Deliver a limited, single-user operating system for one confirmed PC that boots without Windows and supports a portrait command-center workflow. This specification is provisional until hardware and application requirements are supplied.

## Confirmed product requirements
- Personal system for Cody, with a vertically oriented 65-inch display.
- The command center is the primary interface, preserving its dark appearance, navigation, focus timer and visible media player.
- Use actual personal records and actual device readings, not simulated live information.
- Saved location, email, calendar and playlist choices remain editable.
- Replace required Windows dependencies eventually; do not substitute a Linux reskin for the requested new operating system.

## Initial supported scope
- One owner and one hardware configuration, selected after inventory.
- Boot, basic graphics, input, local files/settings, network access, supported audio and safe shutdown.
- A maintained web runtime port sufficient to render the command center. The runtime choice is unconfirmed.
- Core desktop operation without cloud access; external email, calendars, weather and streaming remain network-dependent integrations.
- Native telemetry is read-only. Missing sensors remain explicitly unavailable.

## Out of scope for the first release
- Universal PC hardware support or Windows executable compatibility.
- Multi-user deployment, arbitrary third-party installation and an application marketplace.
- An independently developed browser engine.
- Guaranteed DRM, every video codec, gaming, advanced GPU acceleration or every peripheral.
- Removing Windows before acceptance and recovery testing.

## Acceptance checklist
| ID | Requirement | Evidence needed |
| --- | --- | --- |
| BOOT-01 | Boot with no Windows runtime or Windows system partition required | VM boot with only the new OS image; repeat on the approved test drive |
| DISPLAY-01 | Render the command center on the portrait display at its confirmed resolution | Hardware screenshot and checks for clipping, input alignment and readable text |
| INPUT-01 | Keyboard and pointer interaction work | Navigate screens, edit settings and enter a text record |
| DATA-01 | Local records and settings survive restart | Create a record, save sources, restart and read the same values back |
| OFFLINE-01 | Core desktop remains usable without network | Disconnect network; reopen local records and settings; external services show truthful unavailable states |
| NET-01 | Network and encrypted external connections work | Successful connection to a controlled HTTPS endpoint with certificate verification enabled |
| AUDIO-01 | Supported local audio plays | Play a known local sample through the selected output device |
| MEDIA-01 | Any promised streaming capability is separately qualified | Test the actual selected provider content, runtime and codecs; otherwise keep streaming outside release claims |
| SECURITY-01 | Unprivileged programs cannot access protected resources | Denied file/service calls, invalid credentials and cross-process access tests |
| TELEMETRY-01 | Supported readings are real and read-only | Compare readings to an independent measurement; reject write/control requests |
| POWER-01 | Safe shutdown and reboot preserve data | Repeated shutdown/reboot followed by integrity checks |
| RECOVERY-01 | A failed update or damaged install can be recovered | Restore from a verified backup/test recovery image and reopen records |
| STABILITY-01 | Daily workflows remain usable over an extended run | Agree the test duration after target selection; record uptime, crashes and data-integrity results |

## Safety and release rules
Develop in a virtual machine first. Hardware testing uses a spare machine or dedicated test drive with a known recovery path. Firmware/security changes require an explicit decision; do not disable security features silently. A failed acceptance gate blocks Windows retirement.

## Decisions still needed
Exact PC hardware, display resolution and input needs; essential app/workflow inventory; spare hardware; kernel architecture and systems language; filesystem and update strategy; maintained runtime feasibility; licensing review; team and budget.