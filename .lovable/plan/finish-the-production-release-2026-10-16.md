# Finish the production release

## What only you can do (on the PC)

I can't reach your PC from here. These steps need you:

1. **Run the companion setup.** Go to System Monitoring and download the setup. Then run `powershell -ExecutionPolicy Bypass -File .\command-center-setup.ps1` once.
2. **Restart Windows and sign in.** Don't open anything yourself. I'll confirm from the cloud side that readings start arriving by themselves.
3. **Ask PC Chat "What apps start when Windows starts?"** I'll check that the request reached your PC and was answered.
4. **Try your TV remote** on the new on-screen keyboard (step C below) and tell me which buttons work.

Right now the only PC Chat lookup on record expired, because the old companion doesn't listen for questions. That's expected until step 1 is done.

## What I'll build

### A. PC Status page (live)
- A new **PC Status** page in the SYSTEM menu, also available as a Desktop shortcut and TV channel.
- Big live tiles for CPU, memory, disk and network, each with a 10-minute trend line, plus an "updated X seconds ago" note.
- It refreshes every 5 seconds and shows "Offline — last reading at …" when the PC stops sending.
- System Monitoring keeps the hardware report and the companion download. PC Status is just the at-a-glance view.

### B. Two-way chat between the TV and the PC
- **Messages to the PC:** a **Send to PC** switch in PC Chat sends your message as a real message, not a question. The PC shows a Windows notification and a small reply window. The reply appears back in the chat on the TV and your phone.
- **Automatic alerts:** the companion posts a message into the chat by itself when:
  - memory stays above 90% for 2 minutes
  - drive C: has less than 10% space free
  - Windows needs a restart
  - the companion has just started after a reboot

  Each alert is sent at most once per hour.
- Each message is labelled **You**, **Assistant** or **PC**.
- Nothing the PC sends can run commands. Closing apps still needs your Approve tap.

### C. Typing with the TV remote
- A **Keyboard** button in PC Chat opens a big on-screen letter grid. It also opens automatically when you reach PC Chat by remote.
- Use the arrow buttons to move, OK to type a letter, and Back to delete a letter or close the keyboard. The grid has space, delete, send, and a row of the quick questions.
- While the keyboard is open, number buttons type digits instead of changing channels.

### D. PC Chat on your phone
- A phone-sized layout: the message box stays on screen above the phone's keyboard, the quick questions scroll sideways, and the Approve / Deny cards are thumb-sized.
- Works in the installed phone app you already have. Nothing new to install.

### E. Tidy-up before publishing
- Update the task list so it shows what is really done. Several "waiting for sign-in" items are already done.
- Check every page signed in at 1080×1920, 2160×3840 and phone size, including the new pages.
- Delete the test calendar event "Live sync check".
- Remove the unused second email service from Settings, since Compose sends through Gmail.
- Publish to os.3bi.io.

## Still open after this
- Proton Drive replacement check (next in the Windows Replacement order).
- YouTube private playlists (needs your OK to connect).
- The new operating system and its local drive. These stay a separate project.

## Technical details
- PC Status: a new page reading the same telemetry row. The trend comes from a small rolling history of recent readings, capped at 120 points, written by the telemetry receiver into `pc_connections`.
- Messages: add a `pc_messages` table (owner-only RLS, author = owner | assistant | pc, kind = message | alert, read flag). The companion polls the existing `/api/public/pc-requests` endpoint, which also returns unread owner messages. A new authenticated POST there accepts PC replies and alerts. Bodies are capped at 1,000 characters and rate-limited. Notifications use built-in Windows toast plus a reply input box, with no extra installs. PC Chat merges messages into the transcript and polls every 3 seconds.
- Alert rules live in a tested shared module (thresholds, one-hour cooldown). The companion mirrors them.
- Remote keyboard: a focus-trapped grid component. The shell's channel handler skips number keys while the keyboard is open, and that rule is covered by a test.
- Tests for: the alert thresholds and cooldown, the message body limits, and the keyboard's key-to-letter movement.
