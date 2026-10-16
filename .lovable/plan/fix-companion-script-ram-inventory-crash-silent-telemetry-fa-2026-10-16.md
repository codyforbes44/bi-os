# Fix companion script: RAM inventory crash + silent telemetry failures

Cody ran the companion on the host PC. Two problems:

1. `Measure-Object : The property "capacityGb" cannot be found` — the script builds inventory entries as PowerShell **hashtables** (`@{ capacityGb = ... }`). `Measure-Object -Property` cannot read properties from hashtables, so the RAM total line throws, the whole inventory block is abandoned, and no hardware report is ever sent.
2. `Telemetry could not be sent.` every 15 seconds — the catch swallows the real error, so the cause is hidden. Likely the request itself fails (body serialization or a rejected response), but we can't tell because the message is discarded.

## Fix (src/components/command/screens.tsx, companion script template)

- Build every inventory entry as `[PSCustomObject]@{ ... }` instead of `@{ ... }` (RAM slots, GPUs, drives, adapters, displays). This makes `Measure-Object -Property capacityGb -Sum` work and serializes identically to JSON.
- Guard the RAM total: if no memory modules are returned, fall back to `Win32_ComputerSystem.TotalPhysicalMemory` so the inventory still sends.
- In the telemetry loop's catch, print the real error: `Write-Warning "Telemetry could not be sent: $($_.Exception.Message)"` so any future failure tells us exactly why instead of a generic line.
- Same for the inventory catch: include the exception message.

## Verify

- Re-generate the script text and sanity-check the PowerShell syntax (the template is a JS template literal — confirm no escaping regressions).
- Run the existing test suite (bridge schema tests cover the inventory shape the fixed script sends).
- Cody re-downloads the companion from System Monitoring and runs it again; confirm readings arrive, the hardware section fills, and no warnings repeat.

## Note for Cody

After the fix is live: System Monitoring → Download Windows companion (fresh copy), then run `powershell -ExecutionPolicy Bypass -File .\command-center-windows.ps1` again and keep the window open.
