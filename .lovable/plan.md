# Spreadsheet viewer and editor for Excel and CSV files

## Goal
Add a **Sheets** page to the command center that opens Excel (.xlsx, .xls) and CSV files — from your Drive or from the device — displays them as a proper spreadsheet grid, lets you edit cells, and saves the result back to your Drive.

## What you'll get
- New **Sheets** entry in the left menu (FILES group, next to Drive).
- **Open from Drive**: pick any .xlsx/.xls/.csv stored in your Drive; it loads into a spreadsheet grid with column letters and row numbers.
- **Open from device**: upload a spreadsheet file straight from the PC or phone (it is also saved to your Drive so it persists).
- **Viewing**: multiple worksheet tabs for Excel files, cell values, and basic number/date formatting.
- **Editing**: click a cell to edit; changes can be saved back to the Drive copy (Excel files save as .xlsx, CSV as .csv).
- **Export**: download the current sheet as .xlsx or .csv.
- Works on the 65-inch portrait display and on phones, inside the shared shell so the focus timer and player keep running.

## How it works (technical)
- Use the SheetJS `xlsx` library (client-side) to parse and write Excel/CSV — no data leaves your app; files are read from your private Drive bucket via the existing signed-URL function.
- New route `src/routes/sheets.tsx` + `src/components/command/sheets.tsx`, rendered inside the shared root provider and shell like every other page.
- Reuse existing Drive plumbing: `listDrive` to find spreadsheet files, `signedUrl` to fetch bytes, `prepareUpload` to save edited copies back (new file version, never overwriting silently — saving an edited file updates the same Drive item's bytes via a new upload).
- Editing state is local until you press Save; unsaved changes warn before leaving.
- Owner-only, same as Drive: the page requires sign-in and the owner role.
- Head metadata for the new route per project rules.

## Limits (honest)
- This is a spreadsheet viewer/editor, not a full Excel clone: formulas display their computed values, charts and pivot tables are not rendered, and very large files (100k+ rows) will be capped with a notice.
- The Microsoft Excel connector (OneDrive workbooks) is a separate integration and not part of this step; say the word if you also want to open files straight from OneDrive.

## Verification
- Unit tests for CSV parsing edge cases (quoted commas, line endings) next to existing tests.
- Playwright signed-in check: upload a real .xlsx and .csv to Drive, open both in Sheets, edit a cell, save, reload, confirm the edit persists.
