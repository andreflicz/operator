# Round 90 — 4.22.0

Code: `src/js/32z9f-r90.js`, `mac/phone.html` (Shoot tab, iPhone alarms steps), CSS `/* ===== ROUND 90 ===== */`. Test: `scripts/e2e/r90-test.js` (11; the phone page talks to the real app).

1. **Shoot log (phone → Shoot tab)** — pick the client (today's shoot opens), tick planned videos as you get them, big "+ Just recorded" (kind: Edit of the day, B-roll, Walkthrough, Testimonial, Question, Intro, Script, Other; optional title, note, "needs a look"), plan more from the phone, "Notes for the edit". Tap a logged video to edit its note.
2. **Mac: Business → Shoots** — "To edit" queue (recorded, not edited yet) grouped by shoot, with Review flags, "+ Task" / "+ Tasks for all" (edit tasks in the backlog with the notes) and "Edited". Shoots list: plan a shoot (client + date), plan videos with a reference link/idea, tick recorded, notes. Also in the quick menu's places.
3. **Op tool `shoot_video`** — "we just got the edit of the day" logs it in today's shoot.
4. **iPhone alarms (ntfy)** — set up from the phone: More → Alarms → 1 App Store, 2 Copy (turns it on, copies the channel) → paste in ntfy, 3 Test → "It buzzed" / "Nothing came" (with what to check). Sending fixed: title/priority go in the address instead of custom headers (those made the browser pre-check and could fail quietly), with a blind-send fallback.
Data: `state.business.r90Shoots` = [{id, clientId, date, videos:[{id, title, kind, planned, rec(ms|null), note, review, ref, edited, task}], notes}]. Ready for the AI editing later.

Old test guarded: r83 (ntfy title/priority read from the address).
