# Round 140 (4.72.0): his notes of Dec 25, 4:44–5:02 PM

| His note | What was done |
|---|---|
| "marking clips should not go in the chat… something that we tell Op so he knows for future videos" | Ratings never touch the chat. They are saved to **Clip notes** (new button under the Review video: every rated clip, per client, removable), which the editor reads before every later video. "Make vN" shows in the chat as one short line ("Make v8 · 4 shots · the whole video · a note"); the editor gets the full list behind it. Long lists already written into older chats are folded the same way. |
| "why did the studio after marking all the clips write the updates I just typed into the Op?" | That was the Make vN message being typed into the chat in full (marks + his own words). It no longer is. |
| "once I mark the clips, send it to Op, and stop it, now I can't do it again" | A re-cut that never produced its version (stopped or failed) gives the changes and his note back to the tray, with Make vN ready. The stopped list is not sent twice. |
| "'4 changes for v(x)' the text under it is super fucked up" | The tray is a list: one row per shot (the number jumps to that shot), each change on it with its ×, a long note on its own line, nothing clipped or scrolling inside. |
| "in post the finder / watch / posted / post looks ugly" | A Post row is: play (the video's frame) · title ……… Posted · Post · ⋯. Posted and Post are the same size; Finder and "Not posting this" are in the ⋯ menu. |
| "the analyst / workers connection should be through a Meta API key… post after approval, look at all the ads / content and see the differences" | Workers → **Meta**: paste one key (four steps beside it). Clients are matched to their Instagram and ad account by name; he can change any. The Analyst reads each linked client through the key: up to 200 posts with views, reach, saves, shares (matched to our videos), and every ad with spend, results and cost per result; he is told which ad is one of our videos and to compare paid with organic. The Post composer of a linked client gets **Post now / Schedule through Meta**: one confirm naming the accounts and the time, then it goes out (Business Manager stays beside it). Nothing posts by itself. |
| "see if the prompt stuff we are doing is most efficient" | Measured on his real data: one edit's instructions were ~69,500 characters; now ~59,500 (only the video's own niche playbook is sent). The Make vN lists no longer pile up in the chat history that is re-read on a fresh edit. The other workers' prompts are small (0.5–2.5k characters) and were left alone. |

## Also
- Phone: Queue shows **Posts to approve** for linked clients (tap → asks → goes out through Meta).
- Op's `team_status` says whether the Meta key is connected and which clients are linked.
- The helper got one read-only Meta call (`mt:get`, GET only) for the Analyst; posting uses Round 118's path.

## Questions for Andre
- Meta: the key has to come from him (Business settings → System users). No key is saved on this Mac yet.
- Still open from before: delete the 136 work files in Brothers Mechanical's Assets folder? Ads in a separate folder? Builder installs by itself? Scripts need his OK before the Editor?

## Tests
`r140` 22 checks (phone page included). Updated for intended changes: r124, r137, r139. Regressions (37 suites, r94–r140) clean.

## Not verified on the real app
- Anything against the real Meta: reading posts, insights and ads, and a real post or schedule (no key here; the tests use a stand-in). Meta's field names for insights and ads may need a fix once a real key is in.
- A real stopped edit giving the changes back (tested with the app's own functions, not a live edit).
