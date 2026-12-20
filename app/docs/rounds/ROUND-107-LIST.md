# Round 107 — Operator 4.37.0

From App updates, 12/20 1:50 PM to 2:28 PM (seven notes), plus Andre's answers.

- **One Op chat** (`r107ChatPanel`) beside Make, Queue and Review: a main chat ("Op") and one per video, fixed height, scrolls inside. A video's chat starts in Make and stays with it. The main chat hands work to a video and links to it; they share the memory and the Algorithm. Live steps show while he edits, and what's said meanwhile reaches him at his next step.
- **Flow**: Make → Queue → Review by itself. Changes are made in Review's chat.
- **Versions**: Op used to put his own "v4" in titles, next to the real version number (and in a new folder each time). Titles never carry a number now. Any version can be opened, and the one that's open is the one used for Done, Finder and changes.
- **Make it better**: One version / Improves it once (default) / Works overnight (to 7 AM, at most 12 versions a video, or until Claude usage runs out; the last good one stays). Also in Review, for several videos at once.
- **Deleted videos** (Queue, Review): bring back with chat and versions, also edits that only exist on the drives (`ft:lost`).
- **Clips in Make**: untick, × to take one out, Clear; the list scrolls in its own box and no longer redraws the screen per clip.
- **Footage tab**: cards are noticed (asks once: whose, which days; skips what's already in the folders), copies to Client / day, scans, sorts B-roll. Any folder can be added or dropped in. Every client's shoots with Scan, Sort B-roll, Make a video. A scan is 6 frames + transcript per clip, saved as the clip's note.
- **Client folders**: matched to the folders that exist (`r107Guess`), unsure ones are asked about, none are made for everyone any more. A main folder that is one client's own moves up once (`r107Fix`). No Graphics folder until it's needed.
- A video from a whole shoot (over 20 clips): Op picks up to 20 from the scan before studying them closely.

Done by hand, with Andre's OK: four empty folders the app had made (Brothers Mechanical, Key Foods Yonkers, JJS Construction, Coral Energy) went to the Trash.

Tested: r107-test (16), the new Mac-side functions for real in a scratch folder (11), r94–r106 against 4.36.0's base with no new failures (r94, r95, r101, r104, r106 updated for the new layout).
**Not verified:** a real card, a real scan, a real edit or overnight run, drag and drop from Finder, mac-app-test (needs Node).
**Still open:** Op controlling the whole computer; Op's voice on the phone; GitHub sign-in.
