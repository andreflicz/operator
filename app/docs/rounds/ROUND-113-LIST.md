# Round 113 — 4.44.0

App updates 12/20 10:48 PM – 11:40 PM, plus before bed: "make it so that my phone can stop / snooze / whatever
alarms + start the morning routine."

| Note | What changed |
|---|---|
| mxwqiwactesm4 rules / lessons | `mac/engine/RULES.md` gained what the old AI Editing project knew and the app's editor didn't: the hook (a strong visual, never reused across a client's videos), graphics landing on the word, green-screen info graphics used sparingly, music (scripted talking videos: low, upbeat, not chill; the newest note wins), logo/van shots as B-roll under speech, off-camera questions lifted, XML updates (sequence only, same clip paths, .srt), 1–2 questions after every delivery. |
| mxwqll0dgeui9 notes in Check | Every card in App updates → Check has "Add a note". The note shows on the card and goes to App updates as "Note on: …" for the next round. |
| mxwrtbyn9lkf9 editing progress | While Op edits: the steps in plain words (Reading your notes → Finding the shots → Writing the edit → Rendering → Checking it → Premiere files), a bar, and "about N min left", learned from the last 20 real versions (first versions and revisions apart). Phone shows the same line. |
| mxws4ui309r54 Schedule → Calendar | Personal no longer has Schedule. Calendar: Month / Day / Week. Day is the day's schedule; drag any block (15-min steps) and pick "Just today" or "Every time". Week is the old week template, days off and holidays. Events and day plans just move. |
| mxws7abqfbjgz Workout | Workout, Work hours, meals and Wake up all open one small editor: switch, At, For, Days, "Every time / Just today". Own blocks keep their own sheet (title, kind), and can be dragged. |
| mxws9339qirml Wake up | Same small editor; "Sound, snooze and Good morning" is one tap further. One wake-up time everywhere: the week template's time for that day when it's on (else the alarm's), shown in the list, the editor, the schedule and the phone. "Every time" writes the week too. The alarm switch off now really means no alarm. |
| mxwsc1q53jw0o screensaver | main.js: after 10 min with no input (Settings → Op, next to Alarms on your iPhone: 5/10/20/30 min, or off), every screen goes black with a faint clock and the next alarm, drifting each minute. Any input closes it. Skipped when the screen is locked, while shooting/calm screens are up, while an alarm rings, or when another app is keeping the display awake (a film, a call). |
| mxwsd3bt0domi wrap-up on the phone | Phone → Now after 4 PM: "Wrap up the day" — done today, tomorrow's plan (ticked from today, 10 shown, More), a note for the morning, tomorrow's alarm (or none), then "Done for the day" (clocks out) or "Good night" (sleep). Uses the Mac's own wind-down save. |
| mxwsdl3tqttkc Content light | Content glows orange on the left when a video is ready to review, waiting for his answer, or stopped. Repaints every 20 s. |
| bedtime request: phone alarms | The phone checks every 4 s; when an alarm rings or is snoozed the card jumps to the top of Now: Stop, Snooze, "I'm up · Good morning" (quiets the alarm, starts Good morning on the Mac). "Start good morning" shows in the morning until it has played. The wake-up ntfy notification opens the phone page on the alarm. |
| mxura1xpx4iv0 (12/19) workout + emoji | Workout opens the new editor. The routine emoji picker never lit up the one you tapped (it compared `&#9200;` with ⏰); fixed. |

Tests: `scripts/e2e/r113-test.js` 23/23. Regressions against 4.43: only intentional changes (r80, r86, r87 guarded for
Schedule moving to Calendar and the one editor); other failures match 4.43 at this hour (r85, r86/r87 "now" line
after midnight, r92 1, r80/r72 stops).

Not verifiable here: the screensaver's real idle timing and multi-screen look, pmset display-awake detection, the
ntfy "open on the alarm" link on the iPhone.
