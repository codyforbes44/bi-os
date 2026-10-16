# Local Drive and cloud sync (proposed native spec)

Status: cloud side implemented; native side to be built in the separate OS project.

## Goal
Files stay on the machine's own disk and keep working offline, so nothing depends on Windows or OneDrive. The cloud Drive is the off-device copy.

## Cloud side (available now)
- Every create, rename, move, trash, restore, update and permanent delete is written to an ordered change log with a per-item version number.
- Devices register with a name and keep a cursor (last change they applied).
- Calls (owner session required): `registerDevice(name)`, `listChangesSince(cursor, limit<=1000)` returning changes plus the current item rows, `ackCursor(deviceId, cursor)`.
- File bytes are fetched with the existing signed download links and uploaded with the existing upload preparation.

## Native side (to build)
1. Full local copy under the system's user data volume, mirroring the folder tree.
2. Local journal of offline edits, each tagged with the item's last known version.
3. On reconnect: pull changes since the cursor, apply them, then push local journal entries.
4. Conflict rule: when a local entry's base version differs from the cloud version, keep both — the local copy is renamed `name (conflict, device, YYYY-MM-DD).ext` and uploaded as a new file.
5. Deletes always go to Trash on both sides; permanent removal only after 30 days or explicit "delete forever".
6. Acknowledge the cursor only after changes are durably written to disk.

## Acceptance
- Edit offline, reconnect, change appears in the cloud Drive.
- Edit the same file on both sides: both copies remain, conflict copy named per rule.
- Power loss mid-sync: restart resumes from the last acknowledged cursor without data loss.
