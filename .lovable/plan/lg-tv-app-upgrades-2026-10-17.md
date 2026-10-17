# LG TV app upgrades

## 1. Remote-first navigation
- Every page can be used with only the arrows, OK and Back. The highlighted item gets a clear glowing outline.
- Arrows move to the nearest button or card in that direction (spatial navigation) on every page, not just Desktop.
- Back goes to the previous page. On Desktop, Back asks "Exit Command Center?" so the app doesn't close by accident.
- The Magic Remote pointer gets bigger targets, and arrows take over again as soon as one is pressed.

## 2. Remote color buttons
- Red = TV PC Monitor, Green = PC Chat, Yellow = Dashboard, Blue = Media.
- A small color legend shows at the bottom of Desktop.
- These buttons are ignored while the on-screen keyboard is open.

## 3. TV screen polish (landscape 1920x1080)
- Landscape layouts for the TV app with safe margins (about 5%) so nothing gets cut off at the screen edge. This also fixes the "Last 10 minutes" labels on the monitor page.
- Bigger text, made for reading from about 3 m away.
- Burn-in protection: the monitor page shifts slightly every few minutes and dims after 10 minutes of no remote input. Any button wakes it.

## 4. Opening page and splash
- A setting, "TV app opens to": Desktop or TV PC Monitor. It's saved on that TV.
- A branded splash screen while the site loads, and an Offline screen with Retry if the internet drops.
- The LG app is repackaged with a new icon and splash. You reinstall it once with the same `ares-install` command.

## Technical details
- New `src/lib/os/spatial.ts` handles focus movement between elements marked `data-focusable`, with tests. Back and color keys are handled once in the shell's remote handler (webOS keyCodes: Back 461, Red 403, Green 404, Yellow 405, Blue 406).
- The TV app is detected from the webOS user agent or `?tv=1` in the ipk's launch URL. When it is, the root element gets `data-tv`, which turns on the landscape and safe-area styles.
- The ipk's appinfo.json gets a new splash image, `disableBackHistoryAPI: true` so the app handles Back itself, and a launch URL that reads the saved opening-page choice.
- After this is built, you'll need to publish and reinstall the ipk.
