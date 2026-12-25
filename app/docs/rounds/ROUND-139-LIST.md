# Round 139 (4.71.0): his second batch of notes (Dec 25, 3:40–4:17 PM)

| His note | What was done |
|---|---|
| "you can pick the models but not the versions in studio" | The model menu lists versions: Opus 5.6 / 5.5, Sonnet 5.6 / 5.5, Fable 5.2 (and Haiku 5.5 for Op). The chip shows the version. An older version is used for that video's edits (or Op's chat). |
| "I would like to not have to mark clips good twice" | A part of a clip rated Good or OK once shows as Good / OK in every later version and video that uses it, and the editor is told to keep it. A rating given in this video still wins. |
| "for this good clip I wouldn't use it here… let's use a 'working' clip here" | Per shot: **Too similar**, and **Use here** (Working · The owner · The team · The logo · Finished work · The place). The editor is told the clip is good, just not for this spot. |
| "mark videos that have bad exposure/colors" | Per shot **Bad colors** (remembered for that clip), whole video **Colors off**. |
| "clips should go with the audio and what's being said… Algorithm change" | Rule "Pictures follow the words" in the editor's rules, in every edit, and in the Algorithm. |
| "what is 'ask Op about this shot'" | It puts the shot into the chat so he can ask or tell Op about it. Renamed **Talk to Op about this shot** (with a tooltip). |
| "swap for me… scrubbing through a specific clip, or clicking a button and AI will just find another clip" | The two buttons are named for what they do: **Pick another part** (scrub the clip, choose the part) and **Find another clip** (one click). |
| "a counter for how many times we've used a specific clip" | The shot shows "in N videos"; every edit gets the list of clips used in 2+ videos to rest, and the rule "find the good clips once before any clip is used again". |
| "caption styles in the editor… change the position of text… nothing in the algorithm that forces us to not be creative" | Review → **Captions**: five looks (his usual, word by word, bold caps, small and clean, none) and four places (top, middle, chest, low); per video, or "Every video of theirs". Rules: his usual look is a default, not a law; never the same type of video twice in a row. |
| "don't the analyst need to be set up? he needs to see the ad accounts/profiles… go through old content… stats from social" | The Analyst's sheet (click his card): each client's Instagram profile and ad account name. He reads the profile (through Social's own accounts when it is one of them, else Apify), matches posts to our videos, fills in the numbers, and uses old posts (not made here) in his look. Typed numbers are never overwritten. |
| "auto-pilot should just be the editor worker" | Studio says Editor (or his name), not Autopilot; new jobs are titled "Editor · …"; phone too. Same switch as before. |
| "add a name for the workers / customize them" | Click a worker's name: a name and "how they should work" (goes into their instructions). The name shows on the card, in the log, on the phone. Builder too. |
| "make sure the app can see the workers and what they're doing" | Op has a `team_status` tool: who is on, what they are doing, what was done lately, what waits for his green light. |
| "Brothers Mechanical has 136 assets… it should just be their logo. Remove that section" | The Assets tile is gone from the client folder rows (B-roll · Logo · Finished). The 136 files were NOT deleted: they sit in that client's own Assets folder on his drive (work files of older edits: frames, pieces, scripts, in three folders named after videos). Deleting them is his call. |
| "mark a video as an ad… put them in a separate file" | An **Ad** switch in Review and on the Results sheet; the editor and Copywriter are told it is a paid ad and to follow an "Ad playbook" document when there is one; the Analyst judges ads apart; Post has **All · Organic · Ads**. (No files are moved.) |

## Also
- The shot inspector never grows taller than the video (it scrolls inside), so the timeline stays in view.
- Phone: the shot panel gets the new fixes and "Use here"; workers show their names; Autopilot reads Editor.

## Questions for Andre
- The 136 files in Brothers Mechanical's Assets folder: delete them from the drive?
- Ads "in a separate file": a separate folder on disk / in Drive too, or is the separate list in Post enough?
- Model versions: is that what was meant (older versions of each model), or something else?

## Tests
`r139` 23 checks. Updated for intended changes: r106, r125, r129, r137, r138. Regressions r105–r139 (those touched) clean.

## Not verified on the real app
- Reading a real client profile (needs Apify set up in Social, or the profile to be one of his Social accounts).
- A real edit using an older model version, the caption looks, and the new shot instructions.
