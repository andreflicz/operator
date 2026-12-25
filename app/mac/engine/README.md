# opfx: how you edit (read this once per session)

This is the engine that made the Batusha, Coral and Brothers Mechanical videos Andre approved (Dec 15–18, 2026). You
don't fill in a form: you write a short Python script per version on top of this library, render it, look at it, listen
to it, fix it, and only then hand it over. Everything below is already installed.

`$OP_PY` = python with the engine · `opfx` = measuring tools (`opfx help`) · `$OP_ED` = talking to the app.
Work folder (`$OP_WORK`): scripts and cache for this video. Each version renders into its own folder (`$OP_OUT` = …/vN).

## The loop, every version
1. Read what Andre asked. `"$OP_ED" say "On it. First I'm …"` (one line, ≤20 words) — before anything else.
   Then read `$OP_WORK/his-notes.md` (every note he gave on this video, written by the app each turn: it survives when
   this chat gets summarised) and `$OP_WORK/shots.md` (shots he turned down: never use them again in this video).
2. Find takes: `opfx words CLIP` (every word with its time), `opfx hear CLIP a b stutter` for doubtful bits. List every take
   of each line (he messes up, Andre says "say it again", the later take is usually the clean one).
3. Pick shots by LOOKING: `opfx strip /tmp/x.jpg CLIP…` / `opfx sheet`, then `Read` the picture. Check steadiness with
   `opfx steady CLIP a dur` (shake under ~2 = steady). Never put a shot in you haven't seen. The hook: see "The hook" below.
   **Steady footage (his rule, Dec 25):** he films many takes, and nearly every take has 1 to 2 seconds that are steady.
   For every shot, compare ALL the takes of it: `opfx pick 1.5 TAKE1 TAKE2 …` (or a folder) prints the steadiest stretch
   of each take, steadiest first; `opfx finest CLIP 1.5` gives one take's best stretches to the quarter second. Use the
   stretch it names, even when that makes the shot only 1 to 2 s long (a short steady shot beats a longer shaky one),
   then `stab=1`. Never take a part by where it sits in the clip (the start, the middle). If the stabilized shot bends
   or wobbles in the render, use it without stab or take the next stretch.
   **Every shot has a point (his rule, Dec 25):** the owner or a worker, the logo or sign, the job being done or the
   finished work is on screen for MOST of the shot. Look at the first, middle and last frame of the exact stretch
   (`opfx strip`): if the point is only there for part of it, cut the shot down to that part or leave the clip out.
4. Write `$OP_WORK/vN.py` (copy the last version's script and change only what he asked).
5. `opfx edges vN.py` → fix EVERY line it prints (see "Clean cuts" below). `"$OP_PY" vN.py still 0.5,3,8,…` → Read the
   stills (hook, every graphic, every transition, the end). Fix, repeat.
6. Render: `cd "$OP_WORK" && OP_OUT="<the vN folder>" "$OP_PY" vN.py` (2 parts at once; ~1–2× real time). The render
   prints `LEFTOVER SOUND …` for any cut that still has a bit of another word in it: fix those and render again.
   If it prints `Another video is rendering: waiting for its turn…`, just wait: renders take turns and yours starts by itself.
7. Check the render: `opfx qc "<video>.mp4"` (caption gaps, black/frozen frames, loudness, what a listener HEARS vs the
   captions — fix any word that doesn't match — and `leftover_sounds`, which must be empty), `opfx sheet "<video>.mp4"
   /tmp/s.jpg 2 10` → Read it. Fix and re-render until it's clean. Andre only ever sees checked work.
8. Premiere files: `"$OP_PY" vN.py kit` (XML on the raw clips + .srt + graphics .mov + sound effects .wav).
9. `"$OP_ED" deliver @$OP_WORK/deliver.json` with `{"video","xml","srt","script","title","notes":{"asks":[…],"changed":[…],"questions":[…],"not_checked":[…]}}`
   (full paths; title without the version number). `asks` = every request in his message, each with how this version does
   it: `[{"ask":"fix the bad cut at 5 s","done":"starts on a clean 'I' from 51.3 s (opfx edges: clean)"}]`.
10. Reply in the old style: "vN is ready." + 2–4 short bullets of what changed + 1–2 questions. No apologies, no essays.
    Questions go last, each as a line starting with "? " and its 2–4 options under it as "- " lines (label, then " — " a few
    words if needed; "(recommended)" after the one you'd pick; "(pick any)" after a question with several answers).
    He sees them as buttons, so no "Other" option.

## Clean cuts (his most repeated complaint: "you can hear what he said before")
Vigan (and most clients) run words together. A cut that starts or ends inside running speech keeps a sliver of the word
before or after ("-ture because", "wall We"), and Andre hears every one. Speech recognition can NOT hear these slivers:
only the level can. `opfx edges` and the render check every cut in 5 ms steps against the room's level:
- `RUN-IN` / `RUN-OUT` = no real pause at that cut. Fix it, in this order: move the cut to the nearest real pause it
  lists (start a word earlier or later, and change the caption to match); borrow the same word from a clean spot it
  lists (`clean "I" to borrow: 51.28` → a tiny cut `(clip, 51.28, <end of that word>, 0, "I>")` then the line from the
  next word, the way v20 of "Why I'm on site" fixed "I walk all the jobs"); or use another take of the line.
- `opfx edge CLIP t [in|out]` shows one cut point up close (the level every 10 ms with `*` on pause frames, the words,
  the pauses, clean copies of the word).
- Never tell him a cut is clean unless `opfx edges` / `leftover_sounds` says so. When nothing clean exists, say which
  cut and what you did in one bullet.

## The hook (the first 2–3 seconds)
He sent back four openers in a row on one video (shot from behind, a door shot another video already used, a plain
walk). So, every first version and every time he says the opening is weak:
1. Gather at least 8 candidates from EVERY shoot of this client (`"$OP_ED" footage '{}'`), `opfx strip` them, Read it.
2. Throw out: his back to camera or face hidden, a plain drive or walk, shaky or soft, anything in `shots.md`, and any
   shot another video of this client already opens on or uses up front (`"$OP_ED" others '{}'` lists them; each
   version folder's `_<name>.json` has `shots`, in order, with clip and time).
3. Pick the one that shows the line best (him working, the finished room, a reveal, his face to camera from the side).
   Two different shots in the first 2–4 s. Name the shot in your bullets.
When he turns a shot down, add it to `$OP_WORK/shots.md` right away (clip, time, his words) before anything else.

## Several versions in one message
"Make two more versions", "work on it a couple more times", "a few versions": make each one, check each one, and deliver
each one (one deliver call per version, each better than the last). After a delivery the app tells you the next
version's folder: render the next one there (`OP_OUT="<that folder>"`). Otherwise one message = one version.

## A video script
```python
from opfx import *
setup(fps=24000/1001)                    # the talking clip's rate (opfx probe)
c = 'C2011'                              # names resolve under $OP_FOOTAGE (this client's folders); full paths work too
E = Edit([                               # the VOICE track, in order: (clip, in, out, gain_db or None, caption)
  (c, 47.42, 50.20, 0, "*Signs your bathroom | needs a *redo, | not a !patch."),
  (c, 64.36, 66.84, 0, "The floor feels *soft | by the *toilet."),
], capy=1110)                            # caption centre y (chest height; keep 220–1650)
                                          # caption LOOK is the brief's choice when it names one (his rule, Dec 25):
                                          #   place = capy (top ~420, middle ~960, chest ~1110, low ~1500); size = size=;
                                          #   font = FONTS['caption']; word by word = one or two words per caption entry
if __name__ == '__main__':               # everything else goes under here (opfx edges imports E only)
    a, s = E.at, E.st                    # a(source_time) -> timeline frame · s[i] = frame where cut i starts · E.T = length
    hold = lambda z=1.0, cy=.46, tr='cut': dict(tr=tr, keys=[(0, z, .5, cy)], push=.012, still=1)
    vis = [(0, 'T', 0, hold()),                                   # 'T' = whoever is talking in that cut
           (s[1], 'C2025', 1.0, dict(tr='dis', push=.012)),       # B-roll OVER the voice, from 1.0 s of C2025
           (a(65.8), 'T', 0, hold(1.1))]
    sh = E.shots(vis)
    els = [El(box('SIGNS YOUR BATHROOM\nNEEDS A REDO', 60), 0, s[1], 540, 235, 'none'),
           El(badge(1, 'SOFT FLOOR', 'y'), s[1], E.T, 540, 1400, 'fade')]
    finish('Signs your bathroom v3', E, sh, els, hits=[(s[1], 'pop')], music=None)
```
- **Captions** must match the words heard 1:1 (the script stops with "caption mismatch" otherwise: that's what keeps
  "I'm licensed" from showing as "I'm insured"). `|` = new page (2–4 words), `*` yellow, `!` red, `+` green, `New_York` =
  one word. The word being said turns yellow by itself. Captions hold until the next one starts (no 1–2 frame gaps).
- **Cuts**: start just before the first word, end ~0.1 s after the last (opfx islands / edges tell you the real edges;
  transcript times are often early by 0.3–0.7 s). Trim pauses over ~0.3 s by splitting a take into two cuts.
- **Silent B-roll beat**: a cut with gain None (no voice), e.g. a slow-mo moment between lines — rarely; B-roll goes OVER
  the voice almost always.
- `gamma={'C2010': 1.12}` on Edit brightens a talking clip; `g=` in a B-roll's opts does the same per shot.

## Shots (vis opts)
- `tr`: `cut` · `dis` (soft dissolve, 8 frames) · `wipe` (clean edge wipe) · `L` / `R` / `U` (whip with real motion blur)
  · `punch` (quick zoom in) · `zoomout`. Whips/zoomout get a whoosh automatically.
- `cam=(zoom, cx, cy)` fixed framing (cx, cy = the point kept in the centre, 0–1) · `keys=[(frame, zoom, cx, cy), …]`
  eased moves (frames relative to the shot) · `push=.012` slow drift in (0 = none; never more than .02) · `still=1` no
  stamp shake · `stab=1` steady a handheld B-roll clip (light) · `stab=2` strong (walking / handheld; look at it after) · `speed=.5` slow-mo (59.94 footage) ·
  `scene=fn(img, f, x)` draw on the clip before the camera (a blur box over a licence plate) · `over=fn(out, f, x)` after.
- A picture file (png/jpg/heic) works as a shot too: `(s[3], '/path/photo.jpg', 0, dict(keys=[(0, 1, .5, .5), (40, 1.08, .5, .5)]))`.
- `E.shots(vis, jump=1.13)`: a jump cut inside one talking take alternates normal / 1.13 framing. `jump=1` = no change.

## Graphics (El = a graphic from frame f0 to f1 at x, y; an = pop | fade | slam | L | R | drop | none)
- `box(text, size, fg, bg, st)` title / tag / label · `stamp(text, c)` tilted stamp (a stamp hit = `(f, 'stamp')` in hits:
  sound + a small camera shake) · `badge(n, text, c)` numbered point · `rows(title, items, n)` list card building row by
  row (`El(lambda q: rows(T, items, 1 + q // 30), …)`) · `bubble(words, n)` the off-camera speech bubble (Andre's own
  voice) · `emoji(ch, size)` · `logo(path)` the client's logo card · `image(path, w)` a picture card.
- Colours: y r g b o p n w k, or '#RRGGBB'. Fonts: Helvetica Neue (`st='Bold'`, `'Bold Italic'`, `CB` condensed black,
  `'impact'`), or a file: `FONTS['caption'] = '/Library/Fonts/…ttf'` changes the caption font.
- Anything custom: `Fx(fn)` with `fn(frame_bgr, f)` drawing straight on the frame with cv2/numpy (the mold that spread
  over the wall, water creeping under the tile, drops falling, a map with a face travelling along it). The library is
  yours to extend: write the function in the video script.
- Safe zone: key text and graphics between y 220 and 1650 (of 1920); never over the face or the product being shown.

## Sound
- `finish(…, music=(file, start_s), mg=-25)` music at mg LUFS, ducked under the voice, faded out. `also_dry=True` = a
  no-music copy too. `hits=[(frame, 'pop' | 'whoosh' | 'click' | 'stamp' | 'ding' | 'cash' | 'buzz' | 'knock' | 'riser' |
  '/path/to/sound.wav')]`.
- `opfx vox CLIP` cleans the room echo off a talking clip once (Apple's voice isolation, like Premiere's "Voice");
  renders then use the clean voice by themselves. Do it for every talking clip in a room. A cut with gain ≥ 5 dB (an
  off-camera voice) uses a version with more of the raw voice so it doesn't vanish.
- The voice is levelled to −15.5 LUFS. Songs: only one Andre gave or one from his music folders (`"$OP_ED" sounds '{"query":"chill"}'`).
- A file he gives you arrives in his message as `[file: /full/path]` (a song, a sound, a clip, a logo, a reference): use that exact
  file. A song he names ("put Building Tomorrow"): search `"$OP_ED" sounds '{"query":"building tomorrow"}'`, then
  `mdfind -name` / `find` on his drives; if it isn't anywhere, say so in one line and ask him to add the file (📎 in the chat).
  Start the song where it hits (look at its loudness with `opfx islands`), not at 0 when the intro is quiet.

## Finding footage
- `opfx best CLIP [len]`: the 3 steadiest sharp stretches of a clip with what to do (as is, stab=1, stab=2, slow-mo).
  Use the best 1–3 s of a shot, not the whole clip.
- `"$OP_ED" footage '{}'` lists every clip of this client (all shoots, B-roll folders, older shoots) with what Op logged
  about it. The log is a map: look at the frames yourself before using a shot.
- `"$OP_ED" assets '{}'`: the client's logo, fonts, colours, LUT, finished videos to match.

## Memory
Durable lessons about Andre and each client go in your memory (it's the same memory the AI Editing project used).
New general rules he gives: also `"$OP_ED" rule '{"text":"…","scope":"general"}'` so they show in the app's Algorithm.

## The app's fast edit (Round 129)
The app can now change a version without you: in Review, "Clip by clip" lets him scrub the raw clip of every shot, mark a
stretch of it (shaky / bad / out of focus / use this part) and swap a shot by hand. A swap makes a "quick version"
(`opfx swap`, a copy of your render with those shots replaced: same look, speed, framing and graphics, not stabilized). When he
presses "Polish it" you get the exact picks: rebuild the base version with exactly those swaps, stabilized and framed properly.
- The version's `_<name>.json` lists each shot with `clip`, `t`, `dur`, and now `speed`, `cam` and `g`: keep `speed` and `cam`
  on your shot dicts (finish() reads them) so his quick versions match your framing and slow motion.
- Parts of clips he marked are in your instructions ("Parts of clips he marked himself"): never use a bad part again, in any
  video; a part marked GOOD is safe.
- `opfx scan CLIP...` prints every second of a clip as JSON (shake, pan, sharp): the same numbers as `opfx steady`.
