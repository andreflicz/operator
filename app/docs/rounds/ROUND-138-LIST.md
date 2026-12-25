# Round 138 (4.70.0): the team hands work on; your green light; the Builder; the phone

From his App updates notes of Dec 25:
- "I need him [the analyst] to be working 24/7. He's the analyst but also making use of that information for the script
  writer. He also works in the ads manager. Understanding what each post does, or what type of person. He works directly
  with the script writer and copywriter. Copywriter is also responsible for setting up post to be posted by me, after
  getting the finalized footage from the editor (which we still have to green light ourselves). Editor needs to take
  videos from the script writer, which is created from what the analyst gets. Everything still has to be green lighted by
  a human, but they do the physical work themselves."
- "Add a bot worker that always works on the app, when on he will go through the updates check for us, test things in
  app, find gaps, and update the app himself."
- "Make sure you update the phone app too."

## What changed
1. **Analyst, always on.** He looks again half an hour after anything new (a video, a result), not once a day. He says
   for every finished video **what the post does and who it is for** (on its Results sheet; given to the Script writer
   and the Copywriter). "Today's note" is now the **Daily report**.
2. **Ads Manager.** Workers → Daily report → Ads Manager: pick the client, paste the rows (or choose the export). The
   Analyst matches them to our videos, fills in the numbers (views, leads, spend, who it reached) and writes who
   responds; the Script writer and Copywriter get it. He cannot log in to Ads Manager himself: there is no Meta
   connection in the app (question for Andre below).
3. **Editor takes from the Script writer.** With the Script writer on, Autopilot's videos come from his scripts: he
   writes "footage scripts" (text on screen + shots to look for, built on the Analyst's findings) and the Editor makes
   them. Filmed scripts still come first. If no script arrives within 40 minutes, or the Script writer is off, the Editor
   works as before, so he never stalls.
4. **Copywriter sets the post up.** Once a video is green-lit (approved) and has its copy, he picks a day and time (one a
   day per client, at the hour that client usually posts, else 6 PM). Andre still posts it himself; his own choices are
   never overwritten.
5. **Your green light.** Workers opens with what waits for him: videos to review, posts ready, scripts to pick, a new
   app version. Each is one tap away. Also on the phone.
6. **Builder** (a switch, off by default). When on: ten minutes after his last new App updates note, when the editor is
   idle and nobody has unsaved work in the source, one Claude Code session works in the app's source: reads the notes,
   writes the round, tests, builds the zip into Downloads, commits and pushes. No notes: one small upkeep pass a day.
   It never installs: "Install X" is his green light (Workers, the usual update card, or the phone). At most one run
   every three hours; nothing more runs while a version waits to be installed.
7. **Phone.** Review videos open **shot by shot**: tap one or several shots, the same six ratings and fixes, music notes,
   a note, the list of changes, "Make vN" (two taps). Queue shows Your green light, the Builder (switch + Install) and
   the Daily report.

## Questions for Andre
- Ads Manager: paste / export works now. A live connection needs a Meta developer app and a token from him. Wanted?
- Builder: it stops at "ready to install". Should it also install by itself when nothing is running?
- Editor: he takes the Script writer's footage scripts without asking first (the video is green-lit in Review).
  Should scripts need a green light before the Editor spends time on them?

## Tests
`r138` 26 checks (incl. the phone page); `r132` updated for the new names. Regressions r101, r112–r117, r128–r137 clean.

## Not verified on the real app
- A real Builder run (it would spend usage and build a version on its own); tested with a stand-in session.
- Real model answers for the post tags, the Ads Manager export and the footage scripts.
- The phone page on a real phone.
