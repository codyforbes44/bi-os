# Operating-system foundations

## Direction
A new operating system with Cody’s command center as its primary interface, not an existing OS with a new skin. The final daily-use system must not require Windows.

These documents are the first deliverable of the approved roadmap. They are specifications and planning records, not a bootable operating system or implemented native services.

- [First-release specification](first-release.md)
- [Dependency register](dependencies.md)
- [Interface-to-system contract](platform-contract.md)

## Delivery gates
1. Confirm one hardware target and the essential workflow inventory.
2. Verify the current interface and its saved-data/service workflows.
3. Boot a new research kernel in a virtual machine.
4. Implement isolation, processes, storage, networking and recovery.
5. Port a suitable maintained web runtime and connect local services.
6. Qualify the system on a spare machine or dedicated test drive.
7. Retire each required Windows dependency after replacement and recovery tests pass.

No deadlines are committed. Kernel design, systems language, development environment, engineering team and budget remain to be selected. Driver and web-runtime feasibility must be investigated before claiming compatibility.

## Immediate inputs needed
- PC model or motherboard, CPU, GPU, RAM, storage devices and network adapter.
- Display model, resolution, connection and whether touch input is required.
- Required audio, keyboard/mouse, Bluetooth and USB devices.
- Essential Windows applications, scripts and everyday workflows.
- Availability of a spare test machine/drive and verified backups.

Do not collect passwords, provider tokens, hardware serial numbers or account recovery codes for this inventory.