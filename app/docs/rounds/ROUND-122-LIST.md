# Round 122 (4.53.0): Studio lighter and more practical

His ask: "go through the app and make things more efficient / better all around … with the new studio section only", then
"think about the practicality of everything, the upload area, the footage, studio … imagine testing it and what issues you
would see". No new App updates notes since R121.

His answers: model = always Opus; two at once = "whatever is best, one at a time for default" (he'll get a separate machine);
cost line = yes; after Done = open the next one.

How it was checked: a private, read-only copy of his real Studio data (jobs, clients, footage queue) loaded into the test
browser, his real folder tree on T9 listed read-only, and the last 12 editor sessions measured (tokens, turns, pictures,
biggest outputs). Nothing of his was changed.

| Found | What changed |
|---|---|
| Op's first message is 50–90k characters: notes for every clip of the day (69 clips = 85k), re-read on every one of 30–70 turns | The brief keeps a **short map** (path, length, kind, one line, good ranges; talking clips keep their words). The full notes go to `$OP_WORK/clips.md`, which Op greps. If the file can't be written, the full notes stay in the brief. |
| Sessions repeat themselves: 6–27 bare `cd`s, the same check pictures opened again, checks one turn each, whole engine files cat'ed | "Work light" rules added to Op's system text: paths instead of cd, each check picture once and small, related checks in one command, grep instead of whole files, and quality first (never skip a check). |
| Nothing says what a video costs | Each editor run records minutes and plan cost on the video; Review shows it on the client line: "Batusha Corp · Contracting · 38 min · about $9 of plan". (The bridge object is read-only, so the wrapper defines the property instead of assigning it.) |
| Done left you on the same screen | Done opens the next video waiting for review (keeps the client filter) and says "Done. N left to review." |
| The queue doesn't say how long | "3 videos · done around 9:40 PM" (average minutes per run once two are known, 12 min before). |
| **Real bug:** in Make, switching the client kept the old client's footage (his Make had Coral's 163 clips under Batusha) | Switching the client drops clips that sit in another client's folder. Their own footage, or a loose folder he picked, stays. |
| **Real, happening now:** T9 has 52 GB free, the Brothers Mechanical Dec 18 card needs 77 GB. The app said "Trying again soon" and added a new "Not complete · 35 missing" card each try | A full drive is its own state: "T9 is full · needs 77 GB, 52 GB free" with **Another drive** and **Try again**; it checks again every 10 min by itself, no "Not complete" cards, no retry count. The room check now counts only files not already there. One folder shows one card (the newest); an empty folder says "Nothing yet". A one-time fix cleaned his two empty cards and the stuck retry. |
| Another drive | Copies into `<drive>/<client>/<day>/Card A`, checks it the same way, scans it after. |

Two at once: kept at one (his default). Worth adding when the second machine is here.

Files: `src/js/32z9zq-r122.js`, `mac/main.js` (dump:start room check), ROUND 122 CSS block, `scripts/e2e/r122-test.js` (13 checks).
