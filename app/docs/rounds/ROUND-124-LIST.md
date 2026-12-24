# Round 124 (4.55.0): Studio connected and easier to review

App updates since R123 (10 notes, Dec 23 8:24 PM – Dec 24 5:02 AM) + in chat: "please update. Soon I will provide a more
indepth way for how we will edit / how the whole studio should look like but do what you can" (so: no redesign here).

| His words | What changed |
|---|---|
| "the jjs shoot dissapered for some reason" | It was there all along: the Shoot list only showed the last 21 days (the phone's: 14) and that doc is dated Nov 12. Every shoot stays on the list now (newest first, 6 + **Older**), on the phone too. |
| "the shoot guide is ready, clicking on notificaiton dont do shit" | Notes that are about something open it: the shoot, the queue, Review, Post. |
| "in post i want a button that just brings me to the video in finder" | **Finder** on every video in Ready to post (the finished file, else the version). |
| "i linked footage to the thing and it still cant find the footage … stuck in analyze" | Two bugs. (1) Studio looked up a doc's footage by client + date only and ignored the folder paired with it: Make, the queue and the edit itself use the paired folders now (that video's own matched takes + B-roll on, the rest off). Hand-picked clips are never replaced. Still nothing → **Pick its footage** on the video; pairing the doc retries it by itself. (2) The queue's steps read a per-edit analysis that's gone since R109, so every edit showed "Analyze" at 0%: they follow what Op is really doing now. |
| "all parts of studio need to be connected. Like shoot is there to implement all other parts" | The doc shows every edit of a video, wherever it was started ("Ready to review · 4", "Open the 4 edits"); Review has a **Doc** button; a video split off from another one keeps its doc (old ones repaired once); a client folder's Finished tile opens the new Finished folder; Op hears which clips were matched to the video. |
| "the app asking if it's final … any message in that chat just makes another version" | Op is told never to ask, and the question is taken out if he does (chat, his tools, Review's notes; open cards removed once). "It’s final" / "looks good" typed in Review presses **Done** (with Undo). A question with that answer as an option still counts as an answer. |
| "marking moments should look better … backspacing delets it" / "same thing goes for footage" / "drag and drop footage into the text box" | The text box shows moments and files as chips, the same ones as in the chat. Backspace takes out the whole chip, a click plays the moment / shows the file. Drop clips, folders or a song anywhere on the chat; pasting works too. Dropped clips belong to the video. |
| "checking on what to review is kinda hard with all the open chats" | The row of chats is one switcher: by client, with what each one needs ("v4 · has a question"). A row of client buttons shows only one client (Round 121's picker moved in here; the queue and the arrows follow it). In Review ‹ 2 of 6 ›. The number on it = videos waiting for him. |
| "remove the cost … how many tokens … a way to see our usage on claude in app" | Time + tokens on each video (from the next edit on), no dollars. **Claude 17%** at the top of Studio → now, this week, tokens by day and by video; the bars are also in Settings → Op. It asks Claude Code's own /usage (free, about a second). |
| "in client backlog … I cant see anything from Nov-Dec" | Going back a month used the 15th, so a cycle that starts on the 23rd was skipped (Brothers Mechanical, Nov 23 – Dec 22). It steps cycle by cycle now. Nothing was lost. |
| "all the finished videos in one folder … Ai edits --> finish --> client name --> video date --> Video numbered + name … settings for how to change the video names" | Done copies the video to `Ai editing/Finished/<Client>/<video date>/01 Name.mp4`. A newer version takes the place, the one before goes into `Older` next to it; nothing is deleted or written over. **Finished** (top of Studio and Post): file name from pieces (number, name, client, date, version), day folder as 2026-12-16 or Dec 16, live example, rename the ones already there. The done ones from before get copied over once, by themselves (45 s after start). |
| (seen on the way) | Op's `**bold**` and `- lists` show as bold and bullets in the chat (55 old messages had the raw marks). |
| (seen on the way) | **An edit ran twice after a restart.** Quitting the app left its Claude Code session running, and the new start resumed the same edit in a second one (seen live on Dec 24: two sessions on the same JJS ad). Quitting ends them now, a start ends leftovers from before, and a new session for a video ends the earlier one. Only sessions the app started (matched by its own `Op-work/op-edit-…` file). |
| (seen on the way) | **The window was 45-70% busy while idle** with his settings: Op's Rainbow color restyled the whole page 36 times a second (`steps(84)` counts per color, not per round). 6 times a second now: about 20-24% busy, same look (`32z32-r38.js`). |

Decided without asking: the copies in `Content/<client>/Finished` stay where they are (new ones don't go there anymore);
a new client's footage folder no longer gets an empty "Finished"; typed approvals press Done.

Good to know: two JJS shoots exist, Nov 12 (24 videos, not paired) and Dec 12 (25 videos, paired with `2nd Big Prop`):
probably the same doc read twice. Left alone.

Not done: the Studio redesign (waits for his write-up); picking footage from the phone.

Open: the real app's window takes about 2.3 GB of memory five minutes after a start (with an edit running); his data is only
~16 MB and it doesn't happen in the test browser (10-13 MB after hundreds of redraws), so it's something only the real app does.

Files: `src/js/32z9zs-r124.js`, `mac/main.js` (ed:finish, ed:revealFirst, cc:usage, tokens in op:task, st:map leaves Finished
alone), `mac/preload.js`, `src/js/32z32-r38.js` (one number), ROUND 124 CSS block, `scripts/e2e/r124-test.js` (34 checks),
`scripts/e2e/r124fin-test.js` (11 checks: the copying for real in a throwaway folder, leftover sessions on dummy processes), `scripts/mac-test/compare.sh` (suites side by side; the base only where needed).
