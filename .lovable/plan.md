# Replace Chrome with an in-app browser, then work down the list

## Goal

Give Chrome a real web replacement inside the command center, mark it Covered on the Windows Replacement page, then move to the next planned app (Proton Drive) and continue one at a time, in order.

## Step 1 — Browser page (Chrome's replacement)

New **Browser** page in the FILES group of the left menu, inside the shared shell so the focus timer and player keep running.

- Address bar: type a URL or a search phrase (search goes to your chosen engine).
- Tabs: open several pages, switch, close — like Chrome tabs.
- Bookmarks: save, rename, delete; stored in your private records (command_entries, kind `bookmark`), owner-only like everything else.
- History: recent visited pages, clearable.
- Works on the 65-inch portrait display and on phones.

### Honest limit (important)

Many sites (Google, banks, social media) refuse to load inside another app's frame for security. For those, the page shows a clear notice with an **Open in new tab** button instead of a blank box. This is a web-platform rule, not a bug — a fully independent browser engine only becomes possible with the native OS later.

## Step 2 — Mark Chrome Covered

- Set Chrome's replacement status to **Covered** on Windows Replacement, replacement = "Built-in Browser page".
- Record the decision in docs/operating-system/windows-replacement.md.

## Step 3 — Next app in order: Proton Drive

- Proton Drive's replacement already exists: your **Drive** page (private cloud storage, sync-ready).
- Verify it covers what you actually used Proton Drive for (check your Apps & Workflows notes), then mark it **Covered** — or leave it Planned with a note on what's missing.

## Step 4 — Continue down the list

After Proton Drive, continue in order: OneDrive, Proton VPN, File Explorer, PowerShell/Terminal, Remote access, Logitech lighting, Windows Security — one per step, each confirmed with you before moving on.

## Technical notes

- New route `src/routes/browser.tsx` + `BrowserScreen` component; nav entry in shell.tsx (FILES group).
- Tabs/history/bookmarks in command_entries (owner-only RLS already in place); no new tables.
- iframe rendering with X-Frame-Options/CSP fallback detection; URL validation (http/https only).
- Tests: URL/search parsing, bookmark entry shape, tab state rules.
- No fabricated data; empty states when no bookmarks/history.
