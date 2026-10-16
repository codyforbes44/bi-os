# Installable app for Android and iPhone

## Goal

Let you (and anyone you share the link with) install the command center on an Android phone or iPhone home screen, so it launches full-screen from its own icon like a native app.

## Scope: home-screen install, no offline mode

This adds install support only — app icon, name, colors, full-screen launch. It does **not** add offline caching or a background service worker, which you haven't asked for and which would risk the preview showing stale versions. Offline support can be added later as a separate step if you want it.

## What gets built

1. **App manifest** (`public/manifest.webmanifest`)
   - Name "Cody's Command Center", short name "Command"
   - Full-screen standalone display, portrait orientation
   - Theme and background colors matching the app's near-black theme
   - Start at the Overview page
   - Icon entries at 192px and 512px (required by Android)

2. **App icons** (generated, matching the existing favicon's four-square mint grid on near-black)
   - `public/icon-192.png` and `public/icon-512.png` for Android
   - `public/apple-touch-icon.png` (180px) for iPhone home screen
   - A maskable 512px variant with safe padding so Android's adaptive icons don't crop the grid

3. **Head tags** in `src/routes/__root.tsx`
   - Link to the manifest
   - `theme-color` matching the app background
   - Apple tags: `apple-touch-icon`, `apple-mobile-web-app-capable`, `apple-mobile-web-app-title`, and black status-bar style so iPhone launches it full-screen

## How it will work for you

- **Android (Chrome):** open the published app, tap the browser menu → "Add to Home screen" (or the install prompt).
- **iPhone (Safari):** open the published app, tap Share → "Add to Home Screen".
- The installed app opens full-screen with no browser bar, in portrait, with your sign-in preserved.

## Honest limits

- Install only works from the **published** address (os.3bi.io / bi-os.lovable.app), not the editing preview.
- No offline mode: the installed app still needs internet, same as the browser version.
- iPhone caches the icon and name at install time; if we change them later you'd re-add it to the home screen.

## Verification

- Build check passes.
- Open the preview and confirm the manifest loads and the head tags are present.
- Confirm icons render correctly (view the generated files).
