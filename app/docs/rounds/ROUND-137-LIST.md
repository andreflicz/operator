# Round 137 (4.69.0): the front-end editor in Review; finding steady, relevant footage

From his App updates notes of Dec 25 (after using 4.68):
- "I marked a clip as shaky, then I just lost it, I think it went right back to queue. Let us make all the edits, then you
  can send it to queue. Maybe have a front end editor that is simple to use, then take all those inputs and feed it to the
  studio editor as a powerful and specific prompt… Keep into account audio as well."
- "mark how shaky a clip is" · "a way to show that clips are ok" · "easier mark a bunch of clips as good or bad… highlighting
  the video thumbnail at the bottom" · "a clip that's good, but it's too long… a way to initiate a cut in them".
- "The app is bad at finding stabilized footage… every take usually has at least 1-2 seconds of stabilized footage."
- "There has to be a point to each clip… most of the clip has to reflect that."

## What changed
1. **Nothing leaves Review while he marks.** (Tested on his own video: a rating never sent anything; the likely cause was
   the big "Send to the editor" button that appeared after the first mark.) Now every change waits in one tray; "Make vN"
   asks once, then sends. The in-page clip editor no longer has its own send button. Rating pauses the video.
2. **Six ratings**: Good · OK · A bit shaky · Very shaky · Bad · Out of focus (keys 1–6 rate and move to the next shot).
   Good and OK are kept for every future edit and are not changes. A bit shaky = find a steadier part of the same clip or
   leave it unstabilized; Very shaky = that part is never used again.
3. **Many at once**: drag across the stills, Shift-click, ⌘-click, ⌘A, Shift+arrows; one click rates them all.
4. **Per shot**: Too long · Too short · Off the beat · No point · Looks bad stabilized. **Start here / End here** at the
   playhead cut the shot down for the next version ("," and "." step a frame; Space plays).
5. **Whole video** (the music): Off the beat · New song · Music loud · Music quiet · Too long · Too short.
6. **One message to the editor**: every shot with its clip and seconds and exactly what to do, the music notes, his own
   words, which shots to keep exactly (Good) and that the rest stays the same.
7. **Engine**: `opfx pick [len] CLIPS/FOLDER` compares every take and prints the steadiest stretch of each, steadiest
   first; `opfx finest CLIP` finds stretches to the quarter second and counts a jerk inside the stretch against it
   (the old `best` worked in whole seconds). Measured once per clip, cached.
8. **His three rules** (steady first; every clip has a point; the music leads) are in the editor's manual and rules, in
   every edit's instructions, and added to the Algorithm where he can edit them.

## Tests
`r137` 15 checks; `r135` trimmed to what still holds (7). Engine tools tried on three of his clips (read-only).

## Not verified on the real app
- A real re-edit from the new message (how well the editor follows it).
- Dragging across the stills with a real trackpad (tested with made events).
