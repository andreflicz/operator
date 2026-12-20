# Round 108 — Operator 4.38.0

From App updates, 12/20 3:21 PM to 4:04 PM (fourteen notes) and 3:58 AM (Op does everything), plus Andre's answers:
checker shows his notes + status; Op asks only before risky things; XP pop-ups only for big ones; phone gets the client backlog.

- **Op does anything on the Mac** (`mac_task` → `op:task` in main.js): a Claude Code job on his plan with the shell, files, web and
  the screen (`res/op-hand`, a small Swift helper: screenshot, click, type, keys, scroll). Never rm/sudo (Trash instead). Before
  deleting, sending, posting, paying or changing an account he stops with `ASK:` and the app asks you; yes or no resumes the job.
  Settings → Op → Op's hands turns on Accessibility and Screen Recording.
- **Chat**: Op (the full Op, with threads he can open himself, + and ×), New video (the chat is the brief), Videos (each video's chat).
  No Song / Sound / Reference buttons, Op doesn't ask for them mid-edit. A 📎 on a video's chat takes a shoot doc; long docs are broken
  down once (`r108Digest`) to save tokens.
- **Make**: no brief box, no reference, no folder card. Footage is a shoot-day pick (clips under Choose). Remakes is a number
  (0 = one version, past 10 = all night). Setup ⚙ shows only when something's missing.
- **Rules from chats wait on Content → Algorithm → To approve** (badge on the tab), Add or No.
- **Footage**: a day scanned shows ✓, "X of N scanned", "Scan the other N"; click a day for each clip's notes (kept). Folder buttons → 📁.
- **Only B-roll is scored** for sharpness/shake.
- **Content → Library**: every video per client with its stage (Idea, Recorded, Edited, Posted, Not posting, Client said no);
  Op gets the recent ones when writing.
- **AI edits card** on Today and Business: progress per edit, time spent editing today/this week (also in Analytics).
- **Shooting** sits on top of the week in its own colour, and the recorded span counts as shooting, not deep work.
- **Inspiration logging**: pick the day (Today / Yesterday / weekday / date), tabs instead of a long list, Yours for your own.
- **XP pop-ups** only for level ups, finished tasks, streaks or 10+ XP.
- Op no longer says "no connection" right after filing an App update.
- **Phone**: Content → Backlog (tick off), AI edits on Now. Voice falls back to the iPhone's only when the Mac's voice is off.
- **App updates → Check**: each note since 12/18 with Done / Partly / Not yet, the version, what changed and Go there;
  Works, or Still broken (goes back in as a new note).
- Fix: "Work until morning" in Review kept working after the Remakes change.

Older notes checked: tags (done in 4.24 as NFC tag steps), reach out + past touch (4.20), "New alarm" on + (4.28).

Tested: r108-test (23), r83–r107 against 4.37.0's base with no new failures (r94, r95, r98, r101, r105, r106, r107 updated
for the new layout). The Claude Code job was run for real with haiku (steps, ASK, resume). op-hand built and runs.
**Not verified:** Op clicking/typing on the real screen (needs the permissions), a real phone, mac-app-test (needs Node).
**Still open:** Op's voice on the Mac's talk key end to end; linking backlog ↔ AI edits ↔ posted (Andre: later); GitHub sign-in.
