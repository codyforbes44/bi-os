# Replace Proton Drive with OS Drive

OS Drive already has folders, file upload, search, preview, download and trash. To retire Proton Drive it still needs a way to bring your files over in bulk and the few everyday features Proton gives you.

## What gets added

1. **Upload a whole folder** — pick a folder (or drag one in) and its full sub-folder structure is recreated in OS Drive, with progress and a count of anything skipped.
2. **"Move from Proton Drive" guide** on the Drive page — Proton has no way for other apps to read your files, so the steps are: in the Proton Drive app on your PC, download your folders, then use "Upload folder" here. Shows how many files and how much space were brought over.
3. **Skip duplicates** — files already in the same folder with identical content are skipped, so re-running an import is safe.
4. **Share links** — create a private, expiring link (1 hour, 1 day, 7 days) for one file, copy it, and revoke it.
5. **Storage used** — total space used and file count shown on the Drive page.
6. **Mark Proton Drive as covered** — the Apps & Workflows entry becomes "OS Drive (Proton files imported)" and its status changes to Covered once you confirm the import is done; the migration checklist step updates accordingly.

## Limits (honest)
- No automatic sync from Proton — import is a one-time move you start.
- Proton's end-to-end encryption is not replicated; OS Drive files are private to your account and stored encrypted at rest by the storage service.

## Technical details
- Folder upload: `<input webkitdirectory>` plus `DataTransferItem.webkitGetAsEntry()` for drops; create folders depth-first through the existing mkdir server function, cache path→id, then reuse the existing upload path (`{user_id}/{item_id}`). Concurrency limit of 3.
- Duplicate check: SHA-256 in the browser into the existing `content_hash` column; compare against siblings with the same name.
- Share links: new server function issuing a signed storage URL with the chosen expiry, owner-checked; listed links stored as `command_entries` kind `driveshare` (revoke = delete entry; signed URLs expire on their own, so revoke hides the link and short expiries are the default).
- Storage used: sum of `size_bytes` for non-trashed items in the existing list query.
- Catalog update in `src/lib/platform/replacements.ts`; status change via the existing Apps status control.
- Tests: duplicate-skip rule, folder path→parent mapping, share expiry options (1h/1d/7d only).
