# Round 121 (4.52.0): Op keeps your fixes, Auto knows its limits, work never waits for a prompt, ads as sets, footage by card

His 13 App updates notes (Dec 22, 5:09–6:23 PM), plus what he said in the chat: fresh sessions shouldn't forget fixes,
Auto shouldn't agree to lasting things for him, and background work (scans, copies, Mac jobs, overnight work) must carry on
by itself after the internet drops, sleep or a restart.

His answers: ads = he picks hooks / offers / CTAs (hooks always used), one ad per hook × offer; card folders = Card A, Card B;
steadying = "be versatile, make sure you're getting crisp footage"; AI editing card = the one on Today and the dashboard.

| Note | What changed |
|---|---|
| (chat) fresh sessions forget fixes | Every video keeps a **keep list**: each delivery sends `notes.keep` (every fix that must still hold), the app stores it (`j.keep`) and writes `$OP_WORK/keep.md` every turn. A fresh session starts with the list and "read all N of your notes first"; with no list yet, Op writes it first. The "New session" note says what's carried. Fixes for every video go to the Algorithm (rule action). |
| (chat) Auto said yes for him | Auto answers only questions where every item has a recommended pick, and never "from now on" / every video / "is it final / good to go" questions (they wait, `m.r121Wait`). Op is told an "(Auto: …)" answer is never his approval of anything lasting, never memory, never a rule; and never to recommend an option on such questions. The editor memory note that said he confirmed the kitchen visual hook was corrected. |
| (chat) work never waits for a prompt | Stopped edits (sleep, internet, Claude stopping) carry on by themselves for **every** video, not only Auto: after 1, 5, 15, 30 min, then hourly (8 tries a stop), never while offline. Scans: offline doesn't use up tries, they resume when the internet's back and every 10 min. Op's Mac jobs: the internet drops → wait and go again; Operator restarts mid-job → picks up (12 h at most) and posts the result in the Op chat. Footage copies wait for a pulled card / drive and finish. |
| mxz9kh3pp2959 "yes" made another version | When his message only answers Op's question, the turn tells Op to reply in a line unless the answer asks for a change; the status says "Op is reading your answer". |
| (found) Rank it doubled | A later batch from the first chat adds versions to the videos already split off. The two doubles (Buildings, The job) were merged by time, the chat's v numbers updated, the copy moved out. The first chat is told it's only for its own video. |
| mxz9b367b50xh B-roll, warp, marking | Engine: `stab=2` strong steadying, `opfx best CLIP` (steadiest sharp 1–3 s, with what to do), RULES.md: crisp above all, be versatile (best bit, slow-mo on 50/60 fps, steady it, or another shot; drop anything that wobbles), go looking again. Review: **Mark this moment**, **Script** (caption lines with times) and **Shots** (the clips in order) put `[v2 0:07 "line"]` / `[v2 0:02 C2013.MP4]` into the message. |
| mxz9ct6qphxee sort by client | Client picker left of the video tabs: tabs, Queue and Review show only that client. |
| mxz9e1sswo52f B-roll in one folder | After a scan, every clip the scan called B-roll is **linked** (symlink, nothing moved or copied) into `<client>/All B-roll/<Kitchens / Bathrooms / Basements / Outside / Crew at work / Van and logo / Other>/<shoot> <clip>`. Footage walks skip links and that folder. |
| mxz9hkdhmshik + mxz9iuooo1n52 ads | A doc's ad in Make shows **Ad set**: hooks (all on), offers (first on), CTAs (all on), "N ads" = hooks × offers, CTAs rotate. "Make these N ads" queues them one after another, each told its hook / offer / CTA and not to ask what's next. Queue groups them under "Ad set · client · X of N made". Made parts get a ✓ (the existing "Ad" counts: Homeowner call-out + Free 3D design). |
| mxz9nay88n9b0 "Not now" | Gone; the reference row has an ×. |
| mxz9u9nntufix shoot docs by client | Make: with a client picked, the doc list and the picker show only theirs (+ "Another file…"); the Shoot doc chip opens that picker. |
| mxzbpe9k89h19 AI editing at the top | The AI editing card is the last card on Today and Business. |
| mxzbr8yjdd5lj sample clip / Finder | Each shoot on a card: ▶ (a clip from it in the little player) and a Finder button. |
| mxzbswn9yhlnn more than one set | Bring-ins queue (saved, survive restarts): bring in several cards; they copy one after another, wait for a card that was pulled out, retry a failed copy (5 tries). |
| mxzbvxdmltnzm Client → Date → Card | Copies go into `<client>/<day>/Card A` (Card B, … per card that day; the same card again = the same folder). |
| mxzbyei1q9n1o check the upload | After each copy: files and size on the card vs in the folder (by name and size), **Complete** or **Not complete** with what's missing (and it stays in line to try again). |

Main process: `dump:verify`, `dump:has`, `ed:readText` (srt/json/md/txt only), `ft:broll`; `ftWalk` skips symlinks; `All B-roll` is
not footage.

Tests: `scripts/e2e/r121-test.js` 23/23. Regressions: see the commit.

Not checked on his Mac: a real card copy into Card A/B and its check, the B-roll links on his drive, Op's job resuming after a real
restart, an ad set made by the real editor, `stab=2` in a real render (checked on synthetic frames; `opfx best` checked on a real clip).
The phone doesn't have the client picker or the marks yet.
