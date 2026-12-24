# Round 123 (4.54.0): Finder copies, your files in order, a shoot doc paired by hand

App updates since R122 (3 notes) + his asks in chat: "what is worth deleting / not worth deleting … i wouldnt want to clear
all the scanning i did … I want everything to be super organized", "keep the videos in review. dont delete anything yet",
and "make it so i can manually pair a shoot day / doc with videos from corresponding client in footage".

His answers: transfers = Finder does it (nothing after); pairing = pick folders (on the doc and by right-click in Footage);
Coral's `AI edits` waits until the Mario story is done.

| His words | What changed |
|---|---|
| "dont tell me where the folder is, just show on the right … and have a link that opens up to the folder location" | Review: a **Folder** button next to Script / Shots (shows that version in Finder). A path in Op's message is now a small "the v2 folder" button that opens it. Op's editor prompt says never write paths. |
| "the videos that are transferred have slow play back … Just initiate a regular file transfer … dont over complicate it … dont fuck it up" | Bring footage in now hands the copy to **Finder** (its own copy window, every file incl. the camera's .XML side files, same names and dates). Op only picks the clips and the folder, then checks each copied file (size + start/end bytes). Nothing runs after: no scan, no B-roll moving, no pairing for 2 h. A file already there with the same size is skipped; one with the same name but a different size is never replaced (it says which). Stop during a Finder copy = Finder's ✕. The likely cause of the slow playback was the scan + B-roll sorting + pairing all reading the fresh 4K clips right after the copy. |
| analysis / scans / "what is worth deleting" | Your scans (Claude's notes per clip, ~1,059) live on the Mac, keyed by name + size + date: a moved or copied clip keeps its scan; renaming or re-exporting loses it. Deleting an AI edits folder never touches them. **Bug fixed:** the old "Clear cache" deleted scans too; now it clears only clip pictures + transcripts (the Mac redoes those for free). |
| "super organized" | Settings → Your data → **Your files**: on this Mac (scans: always kept; clip pictures; edit chats + Op's memory; editor tools) and per drive (newest versions, older versions, temp files, voice cache, other AI edits folders, the old project's tools), each with its size, Keep / Safe to clear, and a Finder button. Clear only on the safe ones; older versions and temp files go to the Trash (on that drive). |
| "keep the videos in review" | Older versions never touch any version of a video in Review. |
| moving the old AI folder | Done with his OK: `T9/Content/AI EDITS FOLDER` → `T9/Ai editing/Batusha Corp/2026-12-16/` and `T9/Ai editing/Brothers Mechanical/2026-12-18/` (same drive, moved, nothing copied or deleted; log: `~/Library/Application Support/Operator/Backups/moves-2026-12-23.txt`). Op's editor memory points to the new place. Coral's `AI edits` stays (in use). |
| "manually pair a shoot day / doc with videos from corresponding client in footage" | Shoot header: a **Footage** block first in the row ("Pick" / "2nd Big Prop +1"); the ⚙ menu has "Pick the footage…". The picker lists the client's footage folders with any name, plus "Another folder…" (any drive). Pairing then runs over all picked folders; picking again undoes only the ticks the last pairing made. Footage: right-click a folder → "Pair with today's / the Dec 16 shoot doc"; a paired folder's row says "· 📄 Dec 16 doc". Edit it from the doc takes clips from all picked folders. |
| auto-pairing | Calmer: no re-pair after every scan; it only pairs a doc never paired, an empty pairing after an hour, or one whose leftovers weren't read. Hand-picked folders re-pair when one of them gets scanned. |

Not done: picking footage from the phone (Mac only for now).

Files: `src/js/32z9zr-r123.js`, `mac/main.js` (Finder copy in dump:start, st:map, storage clear to the Trash, ft:pickDir),
`mac/preload.js`, `scripts/mac-build.py` (copies the permission texts), ROUND 123 CSS block, `scripts/e2e/r123-test.js`
(20 checks), `scripts/mac-test/index.js` (test browser folder removed even when a run stops).
