# Screen rotation setting

Add a "Screen rotation" choice in Settings → Display preferences: Off, 90°, 270°. When set, the whole Command Center (menu, pages, media player, popups) turns sideways so it reads upright on a TV mounted on its side, for example in the LG TV's own web browser.

## What you'll see
- Settings → Display preferences → **Screen rotation**: Off / 90° (clockwise) / 270° (counter-clockwise).
- Takes effect right away and is saved to your account, so the TV keeps it after reloads.
- A **Rotation for this screen only** checkbox (on by default) saves it just on the current device, so your phone and PC don't turn sideways too.
- Escape route: pressing **R** three times in a row resets the rotation to Off on that screen.

## Technical details
- `settings.ts`: add `rotation: z.enum(['0','90','270']).default('0')` plus a test that it saves and rejects other values.
- Device-only setting stored in localStorage (`command.rotation`), read in `useEffect` to avoid hydration mismatch; falls back to the account setting.
- In `CommandProvider`, set `data-rotation` on `<html>`. CSS in `styles.css`: for 90/270, `body` gets `width:100vh; height:100vw; transform: rotate(90deg|-90deg)` with matching translate and `transform-origin: top left`; `overflow:hidden` on html. Fixed elements (dock, toasts, keyboard) live inside the rotated body so they rotate too; Radix portals render into body so are included.
- Remote arrow keys stay as pressed (no remapping) — confirm on the TV and adjust if needed.
- Verify with Playwright at 1920×1080 with rotation 90 and 270, and that Off is unchanged.
