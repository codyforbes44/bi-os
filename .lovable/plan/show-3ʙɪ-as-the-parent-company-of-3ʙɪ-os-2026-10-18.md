# Show 3ʙɪ as the parent company of 3ʙɪ OS

## What 3bi.io shows
- 3ʙɪ was founded in 2026 by Cody Forbes. It is a remote team.
- Its tagline is "Your business, working as one."
- Support goes to c@3bi.io, with replies within 1 business day.
- 3bi.io has its own Business, Contact, Privacy, Terms and Acceptable use pages.
- 3ʙɪ OS is a product of 3ʙɪ, so it should follow the "Google / Android" pattern: the 3ʙɪ OS name leads, and 3ʙɪ is clearly shown as the company behind it.

## Changes
- **Header:** a small "by 3ʙɪ" tag sits next to the 3ʙɪ OS logo and links to 3bi.io.
- **Homepage, new "From the makers of 3ʙɪ" section** (placed before Questions):
  - 3ʙɪ OS is built by 3ʙɪ, the company behind the 3ʙɪ business suite, founded in 2026 by Cody Forbes.
  - It uses one 3ʙɪ account, has no ads, and AI only acts after you approve.
  - Buttons: **Visit 3bi.io** and **About 3ʙɪ** (opens 3bi.io/business).
- **Homepage opening:** a small line under the buttons: "A 3ʙɪ product · Uses your 3ʙɪ account."
- **About page:** a "Company" block with founded 2026, founder Cody Forbes, remote team, and a link to 3bi.io/business. 3ʙɪ OS is described as a 3ʙɪ product.
- **Footer:**
  - A "Company" column with 3ʙɪ, Business, Contact 3ʙɪ and Download 3ʙɪ, linking to the 3bi.io pages.
  - Add Acceptable use to Legal.
  - The bottom line reads "3ʙɪ OS is a product of 3ʙɪ. © 2026 3ʙɪ. All rights reserved."
- **Support email:** support@3bi.io stays as you asked. 3bi.io uses c@3bi.io, so tell me if you'd rather use that one.
- **Search engines:** add company details for 3ʙɪ (name, website, founder, founding year) and mark 3ʙɪ OS as made by 3ʙɪ. Page titles stay "… — 3ʙɪ OS".

## Technical notes
- Add a `PARENT` constant (name, url, founded, founder, links) in `src/lib/site/public.ts` and use it everywhere, so nothing is hard-coded.
- Add Organization plus SoftwareApplication JSON-LD (`publisher` set to the Organization) to the index route head. Do not put it on `__root`.
- Add styles for the new site classes to `styles.css`, using existing tokens.
- No changes to the command shell or private screens.
