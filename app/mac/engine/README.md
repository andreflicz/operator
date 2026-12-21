# opfx: how you edit (read this once per session)

This is the engine that made the Batusha, Coral and Brothers Mechanical videos Andre approved (Dec 15–18, 2026). You
don't fill in a form: you write a short Python script per version on top of this library, render it, look at it, listen
to it, fix it, and only then hand it over. Everything below is already installed.

`$OP_PY` = python with the engine · `opfx` = measuring tools (`opfx help`) · `$OP_ED` = talking to the app.
Work folder (`$OP_WORK`): scripts and cache for this video. Each version renders into its own folder (`$OP_OUT` = …/vN).

## The loop, every version
1. Read what Andre asked. `"$OP_ED" say "On it. First I'm …"` (one line, ≤20 words) — before anything else.
2. Find takes: `opfx words CLIP` (every word with its time), `opfx hear CLIP a b stutter` for doubtful bits. List every take
   of each line (he messes up, Andre says "say it again", the later take is usually the clean one).
3. Pick shots by LOOKING: `opfx strip /tmp/x.jpg CLIP…` / `opfx sheet`, then `Read` the picture. Check steadiness with
   `opfx steady CLIP a dur` (shake under ~2 = steady). Never put a shot in you haven't seen.
4. Write `$OP_WORK/vN.py` (copy the last version's script and change only what he asked).
5. `opfx edges vN.py` → fix every CLIPPED word and dead air. `"$OP_PY" vN.py still 0.5,3,8,…` → Read the stills (hook,
   every graphic, every transition, the end). Fix, repeat.
6. Render: `cd "$OP_WORK" && OP_OUT="<the vN folder>" "$OP_PY" vN.py` (2 parts at once; ~1–2× real time).
7. Check the render: `opfx qc "<video>.mp4"` (caption gaps, black/frozen frames, loudness, what a listener HEARS vs the
   captions — fix any word that doesn't match), `opfx sheet "<video>.mp4" /tmp/s.jpg 2 10` → Read it. Fix and re-render
   until it's clean. You render as many times as it takes; Andre only ever sees checked work.
8. Premiere files: `"$OP_PY" vN.py kit` (XML on the raw clips + .srt + graphics .mov + sound effects .wav).
9. `"$OP_ED" deliver @$OP_WORK/deliver.json` with `{"video","xml","srt","script","title","notes":{"changed":[…],"questions":[…],"not_checked":[…]}}`
   (full paths; title without the version number). Once per turn.
10. Reply in the old style: "vN is ready." + 2–4 short bullets of what changed + 1–2 short questions. No apologies, no essays.

## A video script
```python
from opfx import *
setup(fps=24000/1001)                    # the talking clip's rate (opfx probe)
c = 'C2011'                              # names resolve under $OP_FOOTAGE (this client's folders); full paths work too
E = Edit([                               # the VOICE track, in order: (clip, in, out, gain_db or None, caption)
  (c, 47.42, 50.20, 0, "*Signs your bathroom | needs a *redo, | not a !patch."),
  (c, 64.36, 66.84, 0, "The floor feels *soft | by the *toilet."),
], capy=1110)                            # caption centre y (chest height; keep 220–1650)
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
  stamp shake · `stab=1` steady a handheld B-roll clip (light, never warps) · `speed=.5` slow-mo (59.94 footage) ·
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
- `"$OP_ED" footage '{}'` lists every clip of this client (all shoots, B-roll folders, older shoots) with what Op logged
  about it. The log is a map: look at the frames yourself before using a shot.
- `"$OP_ED" assets '{}'`: the client's logo, fonts, colours, LUT, finished videos to match.

## Memory
Durable lessons about Andre and each client go in your memory (it's the same memory the AI Editing project used).
New general rules he gives: also `"$OP_ED" rule '{"text":"…","scope":"general"}'` so they show in the app's Algorithm.
