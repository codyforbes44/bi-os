# Homepage share image

## What you get
When someone shares os.3bi.io on social media, chat apps or email, a polished preview card appears. It matches the site: a navy-black background with a faint grid and a soft cyan glow.

## Design (1200 x 630, the standard share size)
- **Left side:**
  - the 3ʙɪ mark with "OS" beside it
  - a small spaced cyan label: "TV · PC · PHONE"
  - the headline: "The operating system for your **business**.", with "business" in cyan
  - a short grey line underneath: "Mail, Calendar, Drive, Meets and Maps on one screen."
- **Right side:** an angled glimpse of the real TV Desktop launcher, with dark cards and cyan icons, fading into the glow.
- **Bottom left:** "os.3bi.io" in small monospace text.
- Large type and high contrast, so the card still reads when it's shown as a small thumbnail.
- Text, logo and any important detail stay away from the edges, because some apps crop the image to a square.

## How it's made
1. Take a real screenshot of the Desktop launcher to use as the device glimpse.
2. Build the card at 1200x630 from the real logo, the real screenshot and the site's fonts. This keeps the text sharp and spelled correctly. A generated cyan glow is used only for the background.
3. Check it at full size and at thumbnail size, and also crop it to a square to check that view.

## Technical details
- Save the image as `public/og-home.jpg`. Keep it under 300 KB.
- Homepage `head()`: add `og:image` and `twitter:image` with the absolute URL `https://os.3bi.io/og-home.jpg`. Also add `og:image:width`, `og:image:height` and `og:image:alt`. These go on the homepage only, not on the root.
- The image works on social sites only after the site is published.
