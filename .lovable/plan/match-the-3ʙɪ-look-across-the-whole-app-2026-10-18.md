# Match the 3ʙɪ look across the whole app

Reference: near-black navy background, faint grid lines with a soft cyan glow, bright cyan accent, crisp geometric headings, spaced monospace labels, cyan filled buttons and dark outlined buttons.

## What changes
- **Colours (every screen):** background deep navy-black, cards slightly lifted navy, borders thin cool slate, text near-white, secondary text cool grey, accent bright cyan (buttons, active nav, focus, charts, status dots). Warning/error colours kept but tuned to sit on navy.
- **Type:** headings in Space Grotesk (bold, tight), body in Inter-like DM Sans kept, small labels/kickers/clock details in JetBrains Mono uppercase with wide letter spacing (like "ENGINEERING · AUTOMATION").
- **Buttons:** primary = solid cyan with dark text, 8px corners; secondary = transparent with thin border, white text.
- **Backgrounds:** public site and TV Desktop get the faint grid + radial cyan glow; command shell keeps a flat navy with the subtle grid only on the page area.
- **Highlight words:** homepage headline gets one cyan word, like the reference.
- **Desktop launcher:** default wallpaper becomes the navy/cyan glow; card tones shift to cyan-based family (custom picture wallpapers untouched).
- **Public header/footer:** logo in a small bordered square tile, nav in grey turning white on hover, cyan "Sign in / Open OS" button.

## Technical
- Edit `:root` tokens in `src/styles.css` (oklch), add `--grid`, `--glow`, `--font-display`, `--font-mono` tokens; replace hardcoded colours in `.site-*`, `.launcher*`, `wall-*`, `tone-*`, TV/drive-viewer rules with tokens.
- Load Space Grotesk + JetBrains Mono via `<link>` in `__root.tsx`.
- Update `.eyebrow`, `.site-kicker`, `.tag`, button variant in `components/ui/button.tsx` radius.
- Check legacy TV CSS post-process still builds; Playwright screenshots of /, /home, /os/desktop, /drive, /tv at phone and desktop.
