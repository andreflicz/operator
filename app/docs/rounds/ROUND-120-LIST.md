# Round 120 (4.51.0): Studio, cleaner and on Auto

From Andre's App updates notes, 12/22 3:57–4:08 PM. His answers: Queue = one list, marked; Auto = a switch by each
chat + "Auto for every video"; the ♫ in the Studio chat box goes. (One Send: built the way his note wrote it.)

Code: `src/js/32z9zo-r120.js`, CSS `ROUND 120` block, `mac/main.js` + `preload.js` (`op:taskStopJob`), `mac/phone.html`.

| Note | What changed |
|---|---|
| Questions: a time stamp + a button that shows what Op means | Any moment Op mentions becomes a ▶ button: `0:31`, `at 15 s`, `[v2 0:12]` jump the Review video there; `[C0012.MP4 0:12]` opens that raw clip on top (Esc closes). Op is told to mark moments that way. |
| Two Send buttons; "Question(s) / Message / one Send" | The card has no Send. A tap only picks (tap again to unpick). The chat box's Send (or Enter) sends the answers, then what he typed. Same on the phone. |
| Review: one Files button; remove "Make it better"; Remove unclear, needs friction | Review's row: Files ▾ … (Send to Drive) Done. Finder / Open / XML / raw clips / reference are in Files. "Delete this video from Studio…" (red) is the last item and asks: "Its chat and N versions go to Deleted videos… The video files stay in their folder." The Queue's × asks the same. |
| "Waiting for you" confusing; on top of the queue is weird | One list, in the order they were queued. A video that needs him gets a yellow dot + "Needs you" + Answer; one that stopped gets a red dot + "Stopped" + Carry on. |
| Auto mode like Claude; chats stopped when the Mac slept | An Auto switch in each video's chat box; "Auto for every video" at the top of Queue. On Auto, Op takes its recommended answers (half a minute later) and gets back to work by itself when it stopped (a minute later, twice at most per stop). Not on Auto: the chat shows "Op paused/stopped before finishing · Carry on · Auto from now on". |
| Send buttons ugly; remove the music button | The chat box is one rounded box: text on top, 📎 + Auto underneath, a round arrow to send. ♫ is gone (a song still goes through 📎 or by telling Op). |
| Reference video prompt in Review and Make | Review: "Add a reference video? · Not now · Add reference" (adding it tells Op to match it on the next version). Make: "✨ Best edit: + Shoot doc + Reference video" under the prompt. |
| Contracting only | Supermarket and Personal brand are greyed out; every new video is Contracting. |
| "Op picks the music" / "Sounds" bad buttons; the typing area as an Op prompt; the footage button | Make: Op asks "What are we making?", you type in a chat-style box with Music / Sounds inside it; Footage has a proper Folder button. |
| Op's chat should reset; conserve credits | A video's Claude session starts fresh (from the notes, the last version and what he said) after 8 h quiet or 8 runs, and says so. The main Op chat starts clean after 8 h quiet (old messages kept aside). One session per video: any older one for the same video is stopped first (the "Ad" had two at once). |
| 3 videos came out as versions of one | Several videos delivered in one go (different titles) become separate videos, each with its own chat. "Rank it" (v2/v3/v4) is split once on start. |
| Auto every AI edit job | "Auto for every video" (Queue). |

Also: the phone's Review never breaks on a version with no question list.

## Tests
- `scripts/e2e/r120-test.js`: 20/20.
- Older tests guarded where the layout changed on purpose (see the commit).

## Not checked on the real Mac
- Auto carrying on after a real sleep; the ▶ seek on a real video file; the fresh-session start on a real long session.
