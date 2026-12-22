# Round 115 — 4.46.0: clients who post their own videos (Google Drive) + the repo as a Claude Code project

## The project (his ask: "update this app in a project through claude code, so context is retained")
- `.claude/skills/round/SKILL.md`: `/round` = notes → questions → build → test → Mac build → commit → report.
- `app/scripts/updates.py`: his App updates notes straight from the installed app's storage (a small leveldb + snappy
  reader, read-only; default = notes since the last round's commit).
- `app/scripts/mac-test/`: the Node-free test tools in the repo (`rt.sh`, `compare.sh`, the Playwright stand-in), no
  more scratchpad setup. CLAUDE.md has an "On Andre's Mac" section.
- Project memory: `~/.claude/projects/-Users-andreflicz-Documents-operator-repo/memory`.

## App updates
| Note | What changed |
|---|---|
| mxxyiplkcqqhk (12/21 7:19 PM) "some of my clients prefer to post themselves. We just need to upload it into google drive" | His answers: a **Send to Drive** button (Done stays the same); the client's Drive Videos folder with his two-month folders ("Dec-Jan"); and "a way to still access the xml file or the raw video ourself… don't forget about right clicking". Right-click a client → **Posts: We do / They do**; "They do" picks their Drive folder (it suggests "<Client> Files/Videos", found in Drive for desktop). Their videos get **Send to Drive** in Review (next to Done; it also marks it done) and in Posting → Ready to post (instead of Post), and on the phone. It goes into this month's folder (an existing "Dec-…", else one that has the month, else "<Mon>-<Next>"), with the caption + hashtags as "<title> caption.txt". Posting has a **Sent to Drive** list (Uploading → In Drive) with **Copy link** (the Drive link comes from the id Drive for desktop puts on the file once it's uploaded). Right-click any finished video (Review, Ready to post, Sent to Drive) or Review's **Files ▾**: open / show the video, open the XML in Premiere, show the Premiere files, show the raw clips, Send to Drive (again / to their Drive instead), copy the Drive link, show it in Drive. |

main.js: `cl:driveFind`, `cl:driveSend`, `cl:driveLink`, `cl:pickDrive` (only paths inside ~/Library/CloudStorage/GoogleDrive-*).
Checked on his Mac (read-only): finds "Batusha Corp Files/Videos", picks "Dec-Jan" (also in January), the link of an
existing Drive file works, paths outside Drive are refused. Nothing was uploaded to his Drive.

Tests: `scripts/e2e/r115-test.js` 9/9. Against 4.45.0 (`compare.sh HEAD`): r114, r113, r112, r111, r110, r109, r108, r107, r106, r105, r104, r101, r100, r99 all the same as the base; r98 and r95 stop at the same step on the base too. No new failures.
