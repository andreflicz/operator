# Round 94 — 4.26.0

Code: `src/js/32z9j-r94-playbook.js` (the playbook, built in), `src/js/32z9k-r94.js`, `mac/main.js`, `mac/preload.js`,
`mac/phone.html`, bug fix in `src/js/32z87-r74.js` (sub-tab drag). CSS `/* ===== ROUND 94 ===== */`. Test `r94-test.js` (22).

## Editor (Social → AI Editor): Make · Queue · Review · Algorithm, engine status in the same row
- **Make**: 1 The video (client → niche, length, brief box + "Attach a document" (txt/md/docx/doc/rtf/pages via textutil,
  PDF sent to Op as a document) + reference video), 2 The footage ("Key Food shoot Dec 18" / pick a folder; tries the day
  before/after too), 3 Op (optional chat). Make the edit → queue.
- **Jobs** `r91S().jobs` [{id,status draft|queued|planning|rendering|review|done|failed, clientId, niche, len, brief, doc, ref,
  dir, clips, versions[{v,plan,dir,video,xml}], chat[], prog, stage, redo}]; draft = `S.mk`.
- **Worker** `r94Work`: one job at a time (playbook: one render at a time). Plan (frames + playbook + niche + beta rules +
  doc + shoot log + chat) → render (speed supported) → XML (Time Remap for slow-mo, slow-mo has no audio) + .srt + cut list
  JSON (`ai-editor-cutlist/1.0`) → Review. Restart-safe (half-done jobs re-queue).
- **Output**: `ed:outDir` → `<drive>/Ai editing/<Client>/<YYYY-MM-DD>/<title>/vN` (drive = the footage's volume, else
  ~/Movies). Raw folders are read only; find/list skip "Ai editing". Warns under 20 GB free.
- **Review**: preview (file://), versions, Op's questions/guesses, chat ("what's off?" → Op redoes → v2), Show in Finder,
  Approve → done → Posting "Ready to post".
- **Op chat** `r94Chat(jobId, text)`: JSON actions set/find/make/redo/approve/rule/cancel; rules need a confirm button.
  Op tool `ai_edit` on the Mac runs it too.
- **Algorithm**: Teach it (R93 flow) + "Added in the beta" + the playbook by section. No importing; an old imported
  brain is retired (kept in `S.r94Old`).

## Posting
- Social "Schedule" tab → **Posting**: Ready to post (approved edits), Scheduled, Posted.
- Bottom-right button on every Social tab = **Post** (sheet: client, video, caption+hashtags, accounts, Now/Later).
- Accounts: Zernio profile name / account name matched to the client, or remembered. Not connected → "X isn't connected
  in Zernio" (+ "Link another account" to link one). Upload + schedule via `zn:post`.

## Other
- Standard + Streaks: one tab "Streaks" (today's standard on top, deep work once, streaks below, quote last). Adding
  is the + button menu (to today's standard / start a streak / make your own); inline add buttons hidden.
- Routine sheet removed (button, day blocks, Op tool). Calendar "Alarms" → **Routine**; phone More → Routine.
- Sub-tab drag: works in the focused tab row copies (`.seg-tabs`, pills); hold the mouse 320 ms to pick one up.
- Phone: 🎬 tab is **Content** (Shoot · Edit · Post). Edit = Op chat / Queue / Review (video streamed by
  `GET /api/video?c=<code>&p=<path in Ai editing>`); Post = ready list → accounts, caption, now/later.
  Phone calls: edState, edChat, edRule, edApprove, edCancel, postAccts, postSend, postList, journalMeta, journalAdd(type, clientId).
- Phone journal: pick a type and a client.

## Tests
- r94 22/22. Guarded (intentional): r91, r93 (editor replaced), r92 (tabs merged, routine), r86 (routine), r89 (Posting).
  Compare r72–r94: no new failures. Phone tests pass. mac-app-test 33. Render with slow-mo + Ai editing folder checked with
  real ffmpeg here. Not verifiable here: real drive, textutil, Zernio upload, Premiere import, the phone video on a real iPhone.
