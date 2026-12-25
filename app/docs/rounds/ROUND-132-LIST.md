# Round 132 (4.63.0): workers

Asked in the chat on Dec 25: "get the app ready to be run from different computers… when the computers are not being used, I
want them working for me in the background: editing full videos, creating scripts, looking over our campaigns, our posts,
analytics. Like a separate agent just doing its job. My workers."

## What changed
1. **Content → Workers** (last tab). Four workers, each with a switch, all off until he turns them on:
   - **Editor** = Autopilot from Round 129 (same switch).
   - **Script writer**: keeps 5 scripts waiting to be filmed per client, counting the ones already on a shoot day (told what
     they already have; once a day per client).
   - **Caption writer**: every ready video gets a caption (never replaces one he typed).
   - **Analyst**: one note a day on what needs attention, by client, with up to 3 things to do. "Write one now" too.
2. **Only when nobody is using the computer** (5 minutes without mouse or keyboard): a switch, on by default. Never while a
   chat is answering. At most 60 jobs a day; a job that fails twice is dropped and logged.
3. **Other computers.** "Add a computer" gives one line to paste on the new computer (Mac or Windows; it needs Claude Code
   signed in, and Python on Windows). It downloads `operator-worker.py` from this Mac and joins through the same door as the
   iPhone (address + 6 digit code). It takes writing jobs from this Mac's queue, answers them with its own Claude Code, sends
   them back. It shows under Computers (working / ready / in use / last seen, jobs done). It stores nothing and touches no
   files on that computer.
4. The phone's Queue card lists the workers with Turn on / Turn off and shows today's note.
5. Under the hood: `mac/worker/operator-worker.py` (+ `test_worker.py`), `GET /worker.py` and a bigger body limit on the
   bridge, `sys:idle`, caption writer split into question / answer so a worker can do the middle.

## Tests
`r132` 12 checks; `python3 mac/worker/test_worker.py` 9 checks (against a stand-in Mac); one real Claude Code run through the
worker file on this Mac answered. Regressions r107–r131: no new failures.

## Not built yet / not verified
- **Video editing on another computer.** Edits still run on this Mac, where the footage and the editor are. To edit on the new
  editing machine it needs Operator itself there (a Mac), or a Windows version of the editor: next step once the machines
  are here.
- **Campaigns and analytics.** The app holds no ad or page numbers (he posts in Business Manager), so the Analyst works from
  what the app knows: what is ready, posted, waiting, scripted, planned. Real ad numbers need a Meta connection.
- The real path from another computer (the app's bridge serving the worker file and jobs) was tested with stand-ins only.
