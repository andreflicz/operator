# Round 111 (4.42.0): the editor from the AI Editing project is back

Andre: editing in the "AI Editing" Claude project (Dec 15–18) was way better; the app's AI "barely listens", the videos
are worse, and he misses the short messages. Found the old threads on his Mac (transcripts in ~/.claude/projects/
-Volumes-T9 and -Volumes-Card-2, the engine in T9/Content/AI EDITS FOLDER/Vigan Shoot 4 - AI edits/_tools, approved
finals in Drive Batusha Corp Files/Videos/Dec-Jan) and compared.

**Why the app's edits were worse**
1. The app's renderer could only do hard cuts + a zoom, with a slow push-in on every cut by default (the "terrible zoom").
   The old engine: blur whips, dissolves, wipes, eased moves, stamp shakes, its own stabiliser, word-by-word captions,
   badges/stamps/list cards/speech bubble, custom effects written per video (the mold, the water under the tile).
2. Round 109 allowed one check render on v1 and none after: every change reached him unwatched ("I didn't do a check
   render" in every message; "I'm insured" stayed on screen when he said "I'm licensed").
3. The session got a summary of his rules, not the ~40 he gave; it could only use one shoot's clips (couldn't find the
   older clip of Vigan with his guys); it guessed field names ("fonts", "transition") that didn't exist.
4. Long apologetic messages instead of "On it. First I'm …" + a short list.

**His answers** (asked before the round): bring back the old engine; render and check every version; install the
Python tools once.

**What changed**
1. `mac/engine` (opfx): the old eng.py/vid.py made general (any clip path or name under the client's folders, any frame
   rate, client logo, no hard-coded paths), plus the Premiere kit (XML on raw clips, .srt, graphics .mov, SFX .wav), and
   `opfx` tools: words / hear (stutters) / islands / steady / strip / sheet / edges (clipped words, dead air) / qc (caption
   gaps, black/frozen, loudness, re-heard words) / vox (Apple voice isolation for room echo) / probe / xmlcheck.
   README.md = the editor's manual (the loop, the script shape, every effect); RULES.md = his rules.
2. main.js: the engine is copied to Editor/engine on start; `fx:setup` installs Python + numpy/OpenCV/Pillow/
   faster-whisper into Editor/py once (already installed on his Mac). Edit sessions get OP_PY, PYTHONPATH, the engine on
   PATH. op-ed takes plain text too (`op-ed say "On it…"`). Both build paths bundle the engine (Resources/app/engine).
3. `32z9zf-r111.js`: the edit session runs in the footage drive's folder (so it has the AI Editing project's memory),
   with Edit + Skill (the greenscreen-overlays skill is in ~/.claude/skills), 500 turns, 4 h. New instructions: read the
   manual + rules, say one line first, render and check every version, one delivery per message, short reply
   ("vN is ready." + 2–4 bullets + ≤2 questions). New tools: say, deliver, footage (every clip of the client, all
   shoots), assets. Each version gets its own folder (title kept from v1), scripts in _work, a per-client cache so a
   clip is transcribed once. Engine missing → installs it; install fails or an older Mac side → the Round 109 editor.
4. His memory on T9 now also has the hype style, Key Food, setup notes and the Dec 20 scripted-video feedback.

Tests: r111 12/12. Regressions vs 4.41.0: r110 10/0, r109 10/0, r108 23/0, r107 16/0, r106 29/0, r105 22/0, r104 17/0,
r101 11/0, r100 10/0, r99 15/0, r95 9/1 and r94 8/1 (same on the base).
Older suites vs 4.41.0: r98, r97, r96, r93, r92, r91, r90, r89, r88, r83, r95b all the same as the base (no new failures).

**Real run** (headless, same flags as the app, Opus, Automatic): "Why I'm on site every day" from his v1–v7 notes →
one checked version in 12.8 min, 80 turns: 35 s, visual hook (Vigan driving the van), crew B-roll under the voice incl.
the November clip of Vigan with his guy, no music, Helvetica captions, "I'm licensed" right. Independent qc: captions =
what's heard, no caption gaps, −16 LUFS, XML ok. In "Ai editing/Batusha Corp/2026-12-16/Why Im on site every day
(engine test)/v1". It sent a progress line after every step: the prompt now says one line, then quiet until delivery.
