# From command center to a new operating system

## Goal and scope
Create a new operating system, not a Linux reskin, with Cody’s portrait command center as its primary interface. Eventually replace Windows-specific dependencies rather than requiring Windows underneath.

This is a staged engineering and research program. The current Lovable project remains the web interface; a bootable operating system needs a separate native development project, toolchain and testing environment. Approving this roadmap does not begin a kernel build or remove Windows from the PC.

## 1. Define the first usable system
- Inventory the target PC’s processor, graphics, network, storage, audio, input devices and portrait display.
- List essential daily workflows and applications; distinguish Windows dependencies from external services such as Google and YouTube.
- Define the initial target as a single-user system for one known PC, with a deliberately limited set of supported devices.
- Establish success criteria: boot without Windows, show the command center, accept input, save and reopen files, access the network, play supported audio and shut down safely.

**Exit gate:** A hardware inventory, dependency register and testable specification for the first usable release.

## 2. Stabilize the command-center interface
- Verify owner sign-in, saved source settings and actual service workflows before depending on them.
- Preserve the portrait layout, shared navigation, focus timer and visible player.
- Plan offline states, recovery screens and portable personal-data export/import.
- Separate interface features from platform capabilities; keep hardware controls out of the web interface until a permission-checked local service exists.

**Exit gate:** A dependable interface prototype and a documented contract for local operating-system services.

## 3. Build a bootable research prototype
- Create the separate operating-system repository and reproducible build process.
- Boot in a virtual machine first using an established bootloader and firmware standards, while developing the new kernel itself.
- Implement diagnostics, memory management, exceptions, interrupts and basic input/display support.
- Begin with a simple diagnostic screen; do not make browser support a prerequisite for the first boot.

**Exit gate:** The new kernel boots repeatedly without Windows and produces usable diagnostics in the virtual machine.

## 4. Add the operating-system foundations
- Implement process scheduling, protected user programs, system calls and permissions.
- Add initial storage, file-system, network, clock and service-management support.
- Establish crash reporting, data-integrity tests, recovery and a controlled update mechanism.
- Replace the PowerShell telemetry path with a native, read-only sensor service as supported drivers become available.

**Exit gate:** Test programs can run, save and reopen data, communicate over the network and recover from controlled failures.

## 5. Bring the command center onto the new system
- Evaluate a maintained browser engine or web runtime that can be ported; do not attempt to build a browser engine from scratch.
- Implement the graphics, fonts, input, networking, encryption and runtime support needed by the chosen engine.
- Connect the interface to narrowly scoped local services for files, settings, telemetry and application launching.
- Provide local persistence and offline operation; make cloud services optional for core desktop operation.
- Treat OAuth, video codecs, graphics acceleration and YouTube playback as separate compatibility milestones. Do not assume existing embeds will work on a new OS.

**Exit gate:** The command center runs on the new system and completes the agreed core workflows without a Windows runtime.

## 6. Test on the real PC without replacing Windows
- Use a spare device or dedicated test drive, verified backups and a recoverable boot path.
- Add drivers for the actual display, keyboard/mouse, storage, network and audio hardware.
- Verify portrait output, performance, thermal visibility, extended uptime and restart behavior.
- Keep Windows available until every essential workflow has a tested replacement.

**Exit gate:** A hardware-specific release candidate passes the daily-workflow checklist and recovery tests.

## 7. Retire Windows dependencies individually
- Track each dependency with its replacement, test evidence and rollback option.
- Replace scripts, application workflows, file associations, hardware integrations and startup behavior one at a time.
- Decide explicitly whether any essential Windows-only software must be ported, replaced or dropped; do not promise universal Windows application compatibility.
- Remove the Windows installation only after backup restoration, updates, security boundaries and essential workflows have passed acceptance testing.

**Exit gate:** No required workflow depends on Windows, and the new system can be restored and maintained independently.

## Technical boundaries and decisions
- Lovable remains a TanStack Start web application; it cannot produce or deploy the kernel, native drivers or a bootable OS image as this app.
- Choose the kernel design and systems language after the target hardware and first-release requirements are documented; a memory-safe approach is preferred where practical.
- Reuse suitable standards and open-source libraries where licensing permits, without substituting an existing operating system for the requested new one.
- Preserve authenticated owner checks for private connected services. Native permissions must be independently enforced by the local system, not trusted to interface buttons.
- Use completion gates rather than dates until a systems-engineering team, budget and hardware target are established. A dependable new OS is a multi-year effort, not a normal web-app upgrade.

## First deliverable after approval
A product specification and dependency register for the first usable release, plus the interface-to-system contract. Record the Windows-independent direction in project requirements and keep the existing app usable; do not begin destructive PC changes or claim a bootable OS has been built.