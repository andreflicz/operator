# Round 119 — 4.50.0: auto mode, AI edit progress, questions like Claude, scans that finish, Bring footage in

His App updates notes 12/22 12:43 – 12:58 PM (9 notes) and his answers: auto mode "Opens + picks up", edit progress
"both" (pill + ring) plus dashboard tiles and Mind view, footage "It splits, I confirm".

| What | How |
|---|---|
| Auto mode | Operator turns on Open at login once (tray menu can still turn it off). At start edits go back in line (already), pairing catches up (20 s), and scans he started carry on (45 s). Nothing new is started: scans only start when he starts them (his call, 12/22). |
| AI edit progress | The big "AI edits" card at the top of Today is gone. Top right, by the bell: a pill with a ring ("1 edit · 60%", "1 question", "2 to review"); click it for each edit (ring with %, client, what it's doing), click one to open it. Today (under the greeting) and Business get an "AI editing" card of the same tiles. Mind view gets a STUDIO sector (key 8): each edit is a moon with its progress; the sector card counts editing / in line / to review / questions. |
| "Something else" | It's the last numbered option of each question; click it and it becomes the box you type in (Enter sends). Same on the phone. |
| Draft kept | What you type in "Message Op" survives anything else redrawing the page (a journal entry, etc.). |
| Answers | Sent as just the answers ("1. The price\n2. Upbeat"), no question marks. |
| Chat text | Op's and your messages can be selected and copied (the app blocks selection everywhere else, and drags started a select box). Option cards use the app's font, calmer boxes. |
| Scans | "Op's notes came back unreadable" fixed: notes are read however they come back (code fences, broken quotes), asked again once, else marked so the scan carries on. A scan he starts is remembered on disk until it's done: after the Mac turns off, or a scan stops on a problem, it carries on by itself (90 s later, 3 tries a folder). Stop clears it. |
| Bring footage in | A plugged-in card is split into shoots: at the gap nearest each shoot's start time from the calendar / shoots, or at gaps over an hour. Each block: time range, clips, size, client filled in (pick another if wrong). − / + for how many shoots. "Bring in all" or one at a time. Ending Shooting mode offers "Bring it in". The grey explainer line is gone ("No card in" chip). |
| Shoot header | Client, date, Filmed / Shots and one ⚙ button: Footage in Finder, Bring the footage in, Look at / edit the doc, Teleprompter, Match the clips to the doc again, Client / date / remove. |
| Footage | A card per client (shoot days, clips, last shoot, "8 to scan" / "All scanned" / "Scanning"); click one for its days. |

Note: a separate session built Round 118 (Meta posting, 4.49.0) in parallel; this round sits on top of it as r119.

Tests: `scripts/e2e/r119-test.js` 19/19 (r118 19/19, r118-meta 44/44, r117 8/8 updated for the new cards).
Not checked live: open at login after a real restart, a real SD card's split, real scans with the AI.
