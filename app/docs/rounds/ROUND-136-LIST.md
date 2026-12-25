# Round 136 (4.67.0, phone part in 4.68.0): the workers are one team

He said (Dec 25): "The analyst should be looking at the content, seeing how it performs and working with the script
writer. The script writer sends the doc to the editor and the script writer helps the editor make the videos. Then the
editor sends the video to the Copy writer, and he'll make the copy for the video." / "Pretty much, they all work together."

## What changed
1. **Results on posted videos** (Post → Posted → Results): views, likes, comments, shares, saves, leads, and "It worked /
   Not sure / It didn't". The row then shows the number. He can also tell Op the numbers (tool `video_results`).
2. **Workers tab is one line**: Analyst → Script writer → Editor → Copywriter (Caption writer is now Copywriter; the
   per-computer pick is "Copy").
3. **Analyst**: when a client's videos or results changed, looks over every video with its results (and how each compares
   with that client's usual) and writes the client's "Their videos" study: what worked, what fell flat, where to go next.
   At most once a day per client. The daily note is still there.
4. **Analyst → Script writer**: a client's scripts wait for that look; the Script writer is told what worked / fell flat and
   builds on it. Every script carries notes for the editor (hook shot, pace, B-roll, words on screen, music, ending).
5. **Script writer → Editor**: when the editor's cut of a script reaches Review, the Script writer compares what is said
   with the script. If lines that matter are missing, Review shows a "Script writer" card; one button sends it to the editor.
6. **Editor → Copywriter**: every video the editor finishes after this update gets its copy from the Copywriter (finished
   first, then those in Review), written knowing what has worked. Older videos and captions he wrote are left alone.
7. Hand-offs show in "Done lately" ("Analyst → Script writer: …", "Editor → Copywriter: …").

## Tests
`r136` 13 checks; `r132`, `r133` updated for the new names and order. `common.js`: `INFO=900` shows more of a failed check.

## Not verified on the real app
- Real answers from the model for the look, the script check and the copy (requests checked, answers were stand-ins).
- The phone's Post screen lists Posted videos with a Results form (4.68.0): the Mac side is tested, the phone page itself was not opened on a phone.
