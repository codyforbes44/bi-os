# 3BI OS public website

## Goal
os.3bi.io gets a public website for visitors. The homepage presents 3BI OS as the system layer for the 3BI suite. Your private command center stays unchanged once you're signed in.

## Pages
- **/ (Home):** A marketing page with these sections:
  - **Opening:** "The operating system for your 3ʙɪ business". Buttons: **Get started**, which goes to 3bi.io, and **Sign in**.
  - **Your devices:** TV, PC, and phone. Each device gets a short section with a real screenshot of the app.
  - **The five 3ʙɪ apps as system apps:** Mail, Calendar, Drive, Meets, Maps.
  - **Highlights:**
    - TV launcher and remote
    - Live PC status
    - Approval-first assistant
    - Private Drive with a TV viewer
  - **Trust:** privacy, no ads, AI actions need your approval.
  - **Questions and answers**, then a closing call to sign up.
- **/features:** A deeper walk through each capability.
- **/devices:** LG TV app, PC companion, and phone install, with honest support notes.
- **/about:** Who 3ʙɪ is, and how 3BI OS relates to 3bi.io.
- **/contact:** Contact by email at support@3bi.io, with no form.
- **Privacy and Terms:** The footer links to the existing https://3bi.io/privacy and https://3bi.io/terms. No duplicate legal pages are created here.

## Shared pieces
- A public header with Features, Devices, About, Contact and Sign in. Once you're signed in, Sign in becomes **Open OS**.
- A footer with:
  - the product links
  - the five 3ʙɪ apps
  - Privacy, Terms and support@3bi.io
  - © 3ʙɪ
- Visual direction: the same dark, glowing launcher look as the TV Desktop, adapted for phone and desktop.

## Your command center
- The current Overview screen moves to **/home**.
- These all now open /home:
  - the wordmark
  - the Desktop Weather shortcut
  - the Dashboard weather card
  - the page you land on after sign-in
- The TV app still opens /tv-launch, so the TV is unaffected.
- Public pages show no private data and run no owner-only data requests.

## Technical notes
- New public routes use a separate public layout outside the command shell. Private screens keep the shared provider.
- Each page gets its own title, description, and social-sharing tags. Canonical addresses point to https://os.3bi.io.
- A sitemap.xml lists the public pages, and robots.txt references it.
- Screenshots are captured from the real app at phone and desktop sizes. Images that aren't screenshots are generated and saved in the app's own files.
- Update the routing test for / and /home, plus each link that pointed to /.
