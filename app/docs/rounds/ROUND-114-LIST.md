# Round 114 — 4.45.0: editing as good as the AI Editing project

Andre: "look at operator app and make the editing as good as 'ai editing' project". Compared today's Op chat for
"Why I'm on site every day" (v8 → v21, transcript ~/.claude/projects/-Volumes-T9/07cf03c7…) with the old project. Both
use the same engine (opfx = the old eng.py/vid.py), so the gap is in how cuts are made and checked, how shots are
picked, and how his notes are kept. He picked what hurts most: **bad cuts / leaked words, bad shot picks, not
listening**; and for "make two more versions": **send every version**.

| What went wrong | What changed |
|---|---|
| "You can hear what he said before" at 5 s, 13 s, 15 s (v18, v19, v20). Vigan runs words together; a cut inside running speech keeps a sliver of the word before. Speech recognition can't hear it (tested: v19's three bad cuts all transcribe clean). | `opfx edges` now checks every cut against real pauses (5 ms level of the cleaned voice vs the room's level): RUN-IN / RUN-OUT with the fix — the nearest pause, or a clean copy of the same word elsewhere in the take to borrow (finds 51.28 "I" and 105.09 "We", the spots v20 fixed by hand). New `opfx edge CLIP t [in\|out]` for one cut up close. Every render prints `LEFTOVER SOUND …` and records them; `opfx qc` lists `leftover_sounds`. Tested on v19: flags all three cuts he heard and passes the clean ones. Levels are cached per clip (~1 s per check). |
| The voice of each cut started on a rounded frame (up to 21 ms inside the word before). | The voice starts at the exact in-time. |
| The Corktown grade dropped silently whenever the cache path had a space ("Ai editing") and /tmp was cleared (v20 caught it by eye). | The look is copied to `~/Library/Caches/opfx` and checked on every render; a warning if it can't be used. |
| The opening took 5 tries (from behind, a door shot another video used, a plain walk). | README "The hook": 8+ candidates from every shoot, rejects listed; `"$OP_ED" others` lists the client's other videos and their shots file; every render writes `shots` (in order, clip + time) to its `_<name>.json`. Shots he turns down go to `$OP_WORK/shots.md` and never come back in that video. |
| Old notes got lost when the chat was summarised (v17); a side story was added that didn't fit the script (v18 → v21). | The app writes `$OP_WORK/his-notes.md` every turn (every note, numbered, with the version he was looking at); the editor reads it each turn and before delivering. Rule: lines he didn't script only if they strengthen the script's point. |
| No proof each request was done. | `deliver` needs `notes.asks` (each request + how this version does it); sent back once if missing. Stored on the version. |
| "Make two more versions" got one ("the app sends one version per message"). | One message can deliver up to 6 versions; after each delivery the app hands the editor the next version's folder. |

Files: `mac/engine` (opfx: tools.py edge checks, cli.py edges/edge, vid.py exact voice + shots + leftover sounds,
eng.py LUT), `mac/engine/README.md` (Clean cuts, The hook, Several versions), `RULES.md`, `src/js/32z9zi-r114.js`.

Tests: `scripts/e2e/r114-test.js` 7/7. r111 and r112 tests guarded for the intended change (deliveries need asks; a
second delivery in a turn is allowed). Against 4.44.0: r113 23/0, r112 19/0, r111 12/0, r110 10/0, r109 10/0, r108 23/0,
r107 16/0, r106 29/0, r105 22/0, r104 17/0, r101 11/0, r100 10/0, r99 15/0 — same as the base.
Engine: re-rendered v21 with the new engine (grade intact, shots + leftover sounds in the json, 14 leftover spots listed).

Not verified: a full editing turn inside the installed app (needs a real Claude Code session on his footage).
