# Windows Replacement Plan

Source of truth: the Apps & Workflows list and the PC hardware report in the app (Windows Replacement page). This document records the starting mapping.

## Hardware target (companion report, 2026-10-16)
| Part | Detail | Driver status |
|---|---|---|
| CPU / board | Intel Core i7-10700 (8 cores), Lenovo 370A, BIOS O4HKT31A | Planned |
| Memory | 12 GB DDR4 (8 + 4 GB @ 2933) — tight; 16 GB+ recommended | n/a |
| Storage | WDC WD10EZEX 1 TB HDD — SSD recommended before real-PC tests | Planned |
| Graphics | Intel UHD Graphics 630 (+ Meta Virtual Monitor) | Planned |
| Network | Realtek 8822CE Wi-Fi | Planned |
| Display | 3840 × 2160 | Planned |
| Audio / input | Realtek audio, USB keyboard/mouse (Logitech) | Planned |

## App mapping (detected running apps)
| Windows app | Replacement | Status |
|---|---|---|
| Chrome | Built-in Browser page (tabs, bookmarks, history) | Covered |
| VS Code | VS Code for the web / code-server | Needs evaluation |
| ChatGPT, Copilot | Web versions | Covered |
| Codex | Codex web | Needs evaluation |
| Slack | Slack web | Covered |
| Proton Drive | OS Drive + Proton Drive web | Planned |
| OneDrive | Migrate into OS Drive, retire | Planned |
| Proton VPN | WireGuard in native network stack | Planned |
| File Explorer | OS Desktop + Drive | Planned |
| PowerShell / Terminal | Native shell; native bridge replaces companion | Planned |
| Phone Link | Command center phone app | Covered |
| Remote access | Native remote access service | Planned |
| Meta Quest Link | None — keep Windows for VR or drop | Blocker (optional) |
| Logitech lighting | Native USB input driver | Planned |
| Windows Security | Native permissions, signed updates, firewall | Planned |

## Migration order
1. Files → OS Drive. 2. Web apps verified in the web runtime. 3. Networking and VPN. 4. Drivers. 5. Retire Windows.

## Retirement gate
Windows retires only when every required app and every hardware part is Covered. Optional blockers (VR) mean keeping Windows for that use or dropping it.
