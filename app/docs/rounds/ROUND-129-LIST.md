# Round 129 (4.60.0): clip by clip, fast edit, Autopilot

Asked in the chat on Dec 25 (plus one App updates note).

## What changed
1. **Clip by clip (Review).** Every shot of a version, the raw clip it came from, frame by frame. The Mac makes a small
   scrub copy of the stretch being looked at (`ed:proxy`: his camera files are 4K 10-bit and can't be stepped through as they
   are). The bar shows the part the video uses, every second's steadiness (green / amber / red, from `opfx scan`), and parts
   he marked. He marks a **part** of the clip: Shaky, Bad part, Out of focus, Use this part, or a typed / spoken note.
   Keys: arrows = one frame (shift = 10), space = play, I / O = start / end, up / down = shot, 1–4 = mark, S = swap, W = watch.
   "Send N to the editor" sends one message with the exact seconds. Marks stay with the clip: every later edit that can see
   that clip is told its bad and good parts (`r129Known` in the editor's instructions).
2. **Fast edit (same window).** "Swap it for me" (steadiest other part of the clip, else the nearest clip that isn't in the
   video), "Steadier part", "Other clips" (the client's footage, with stills and Op's notes), "Put it in". A swap renders a
   **quick version** in seconds (`opfx swap`: same look, speed, framing and graphics; not stabilized) as the next version;
   more swaps re-render that same version. Review says "Quick version" with **Polish it**, which hands the editor the exact
   picks. Old versions' shot lists have no speed/framing, so their quick versions use normal speed and full framing; versions
   made from now on carry both.
3. **Say it.** A microphone button in Clip by clip and in every Studio chat: it records, the Mac's own transcriber turns it
   into text in the box (`ed:hear`). Nothing leaves the Mac.
4. **Autopilot (Studio → Queue).** A switch. While on, and only when nothing of his is editing or waiting, Op starts one video
   at a time until every client has 2 waiting (in review, in line or being made). Clients furthest behind on their reels go
   first; a script that was filmed and never edited comes before a free idea; the editor is told what was already made and
   which clips were used, and to stop instead of forcing a weak one. Per-client chips switch a client off. It waits when the
   drive isn't plugged in, when offline, and 45 minutes when the plan hits its limit; two misses in a row for a client and it
   leaves them for the day. On the phone: the switch and what it's doing, in Queue.
5. **Whose footage** (note my3ac2lj4la6e). The warning says what it knows ("1 clip is in Brothers Mechanical's folder").
   Buttons: "It's Key Foods'" (remembered for that clip in every video; the editor is told), "Move it to their folder" (asks,
   then renames the file into the client's folder on the same drive, sidecar included; every video and mark that used it
   follows; the editor is told the new path), "Re-edit without it".

## Tests
`r129` 31 checks pass. Regressions r107–r128: no new failures (r126 / r128 expectations updated for the new warning words).

## Not verified on the real app
- The scrub copy, clip scan and quick version were run by hand on his real files (20 s of 4K in 7.5 s; a 21 s clip scanned in
  13 s; a shot swapped in a 15 s video in 5 s, colors matching). The buttons that call them were tested with stand-ins.
- The microphone button (needs the real app and microphone).
- Moving footage (tested with a stand-in; no real file was moved).
- Autopilot end to end with a real edit.
