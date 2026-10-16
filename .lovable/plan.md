# OS Drive: private file structure and storage

## Goal
Add a "Drive" screen to the command center: your own folder tree and file storage, saved in the cloud and independent of Windows/OneDrive. Owner-only, matching the existing dark mint portrait design. Later, this becomes the "files" piece of the OS platform contract.

## What you get
- New **Drive** page in the left nav, shown inside the shared shell (timer and player keep running).
- Folder tree on the left, file list/grid on the right, breadcrumb path on top.
- Create, rename, move and delete folders; nesting has no depth limit.
- Upload files (drag-and-drop or button), up to 50 MB each, with progress.
- Download, rename, move, delete files; image, PDF, text, audio and video preview.
- Search by name, sort by name/date/size, and a storage-used meter based on your real files.
- Trash: deleted items go to Trash for 30 days, where you can restore them or delete them for good.
- Empty states only. No sample files.

## Default root folders (created the first time you open Drive)
Documents, Pictures, Music, Videos, Projects, System. You can rename or delete them.

## Security
- Only the owner account (codyforbes@gmail.com) can see or change anything.
- Files sit in a private storage bucket under your account's own path. Downloads use short-lived signed links.
- File names are cleaned, and paths can't escape your own space.

## Technical details
- Private storage bucket `drive`, created with the storage tool (50 MB limit). Object path is `{user_id}/{file_id}`, so moves and renames change only the database row.
- New `drive_items` table: id, user_id, parent_id (self-reference, null means root), type ('folder'|'file'), name, mime_type, size_bytes, storage_path, deleted_at, created_at, updated_at. Unique name per parent among live items, plus indexes on (user_id, parent_id) and on deleted_at.
- Grants for authenticated and service_role, then RLS, then owner-only policies using `user_id = auth.uid() AND has_role(auth.uid(),'owner')`. A trigger blocks cycles (a folder can't move into its own subfolder) and keeps updated_at current.
- storage.objects policies: owner can select, insert and delete only under `drive/{auth.uid()}/`.
- Server functions in `src/lib/drive/drive.functions.ts`, each with `requireSupabaseAuth` and an owner check: list folder, tree, create folder, rename, move, trash, restore, permanently delete (removes the stored object), get signed download URL, and register an upload after the browser uploads straight to storage. Name, size and type checks live in a shared zod module, `src/lib/drive/rules.ts`.
- UI: `src/routes/drive.tsx` (with its own head metadata) and `src/components/command/drive.tsx`. Nav entry goes in shell.tsx.
- Tests (`rules.test.ts`): the 50 MB limit, rejected names (empty, `/`, `..`), the 30-day trash window, and cycle prevention.
- Docs: in `docs/operating-system/platform-contract.md` and `dependencies.md`, mark the `files` capability as "cloud implementation live, native local store pending."
- AGENTS.md: one rule saying drive metadata lives in the database and file bytes in private storage, keyed by id.

## Out of scope for now
Sharing links, syncing with the Windows filesystem, version history, and folder upload. These can come later.
