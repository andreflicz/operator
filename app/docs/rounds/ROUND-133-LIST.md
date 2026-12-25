# Round 133 (4.64.0): the computers share the work

He said (Dec 25): the two new computers are one Mac for editing and one Windows gaming PC; "use both machines' compute as much
as possible. Share the workload when both aren't being used"; the footage may move to a central hub later ("you keep bringing
up T9, that's just how I have it for now"); "let the user of the app pick which part of the app."

## What changed
1. **He picks what each computer does.** Workers → Computers: every computer (this Mac too) has Scripts · Captions · Analyst
   chips. A computer only takes the kinds of work lit for it.
2. **Sharing.** When another computer is free and does that kind of work, this Mac leaves the writing to it ("Leaving the
   writing to Gaming PC") and stays free for editing. A job that has waited 10 minutes is done by this Mac anyway.
3. **A computer is added once.** The pasted line now ends in `--install`: the worker copies itself to `~/.operator-worker`,
   starts with the computer (Mac: a login item that stays running; Windows: a line in the Startup folder, no window) and
   updates itself from this Mac when Operator is updated. `--uninstall` takes it off.
4. Nothing in the app assumes a drive: where each client's footage lives is what he picked on Footage (checked: no fixed
   drive name in the app's code).

## Tests
`r133` 8 checks; `mac/worker/test_worker.py` 16 checks (install / uninstall in a throwaway home folder, nothing installed on
this Mac). r132 still 12/12.

## Still to build (needs the machines)
- **Full edits on the editing Mac.** It needs Operator there, sight of the footage, and this Mac's clip notes (so nothing is
  watched twice on his Claude plan). To be built and tried on the real machine.
- **The Windows PC on video work** (transcribing, finding the steady parts, small preview copies). Needs the editor's tools
  running on Windows and the footage reachable from it: easiest once the footage is on a hub.
- Not tried for real: the login start on Windows, the self-update.
