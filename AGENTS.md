<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

- Render all command-center pages inside the shared root provider and shell so navigation preserves the focus timer and visible YouTube player.
- Keep private service calls in authenticated server functions with an owner-role check; the public shell must never load connected private data without a session.
- Store personal records by kind in command_entries with owner-only RLS; calculate insights only from real saved records.
- Validate workspace source settings with the shared settings schema and consume the saved settings in weather, mail, calendar and playback; keep source selection separate from connected-account authorization.
- Accept Windows telemetry and companion job results only with a hashed pairing token and bounded values; the companion runs only fixed whitelisted lookups (src/lib/pcchat/companion-jobs.ts) and the single close_app action after owner approval in pc_requests — keeps the PC safe from free-form commands.
- Generate companion downloads with the published public endpoint from src/lib/pcchat/endpoint.ts, never the current browser origin — preview access gates reject external PCs before pairing validation.
- Keep native OS work in a separate development project and describe local capabilities through a platform-neutral interface contract; the web app cannot build or deploy a kernel or drivers.
- Drive metadata (folder tree, names, trash state) lives in the drive_items table and file bytes in the private `drive` bucket at `{user_id}/{item_id}`; renames and moves touch only rows so storage paths never change.
- Drive file viewing stays in the shared shell with a focus-contained overlay; lazy browser document readers consume owner-signed file URLs, and viewer keys suppress channel navigation so TV reading never requires a PC or exposes files publicly.
- Load PDF.js and its worker URL through a createClientOnlyFn boundary so Nitro never resolves its browser-only or native canvas dependencies in the Cloudflare server bundle.

- Device capabilities go through src/lib/platform/bridge.ts (web / windows-companion / native); screens never assume a capability the bridge reports unsupported — keeps one UI for browser today and the native OS later.
- Drive sync uses the drive_changes log written by a database trigger plus per-device cursors; clients never write the log directly — guarantees every change is captured once.
- TV-remote channels derive from the saved launcher layout (src/lib/os/remote.ts) and are handled once in the shell — keeps channel numbers matching the Desktop and working on every page.
- Compile a legacy client bundle and post-process emitted CSS for older LG browsers; keep sources in tooling, isolate legacy hooks/output options to the client, and capture only the modern app entry in Start's manifest so SystemJS/polyfill entries cannot corrupt server bundles or startup metadata.
- Keep the LG wrapper source in tv-app and navigate directly to the published TV launch page; file-origin network probes can block startup on LG firmware.
- PC Chat answers only from a server-built briefing of saved companion data (src/lib/pcchat), streamed via /api/pc-chat with owner check; history is one command_entries row of kind pcchat — keeps answers factual and the chat read-only.
- Android foreground telemetry uses runtime-checked platform APIs and owner-authenticated mobiletelemetry snapshots in command_entries; sharing lives in the root provider and stops sampling when hidden, so navigation preserves consent without implying background or native access.
- Layout family comes from src/lib/platform/profile.ts (html[data-profile] set in the root provider from the visible, post-rotation size); portrait TV/phone styling lives in profile-scoped rules at the end of styles.css — keeps portrait first without rewriting per-page class names.
- Public marketing pages are listed in src/lib/site/public.ts and render outside the command shell; the owner Overview lives at /home — keeps visitors away from private screens.
- Keep public company contacts and parent identity in src/lib/site/public.ts, separate from owner authentication and user-selected mail settings — prevents brand updates from changing private access or personal sending behavior.
- Public-page share images use the optional image argument of pageHead; render the same image on its page and keep an optimized public copy for stable absolute sharing URLs — prevents mismatched or unavailable previews.
- Private workspace share previews are static page-title artwork with no account records or screenshots; leaf routes supply explicit absolute image URLs — keeps public link previews independent of private service access.
