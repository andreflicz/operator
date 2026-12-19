# Round 91 — 4.23.0

Code: `src/js/32z9g-r91.js`, `mac/main.js` + `mac/preload.js` (ed:* — the editor's hands), CSS `/* ===== ROUND 91 ===== */`. Test: `scripts/e2e/r91-test.js` (12; the Mac side is stood in). The real render (ffmpeg: probe, frames, cut, 9:16 crop, caption overlay, silent-clip audio, join) was run here with ffmpeg on test clips.

1. **Social → AI Editor** (Op with your editing rules)
   - Editor brain: import a .md/.txt from the AI Editing project (or paste). Goes into every cut, up to ~120k chars.
   - Editing engine: ffmpeg downloaded once into ~/Library/Application Support/Operator/Editor (GitHub ffmpeg-static b6.0, arm64/x64).
   - New edit: pick a shoot (its log + notes go along), target length, the clips folder (external drive / SD; finds videos 3 folders deep, skips "Operator edits"), tick clips, write the brief.
   - "Make the edit": Op (Opus 5.5, else Sonnet) gets 2–4 frames per clip (≤24 clips) and answers JSON: title, hook, cuts (clip, in, out, caption, why), post caption, notes. Checked: unknown clips dropped, times kept inside the clip.
   - The cut is editable (in/out, captions, order, remove, title, post caption); "Redo" with what to change.
   - "Render the draft": 1080×1920, 30 fps, captions drawn in the app and laid over, clips without sound get silence, H.264/AAC → `<clips folder>/Operator edits/<title>.mp4`, opens when done. Drafts list: Play, Show in Finder, Schedule.
2. **Social → Schedule** — posts with video (file or a draft), title, caption, client, platforms (Instagram, TikTok, YouTube Shorts, Facebook, LinkedIn), day + time. At post time: Mac notification (goes to the iPhone via ntfy) + toast with Copy caption; the row turns orange with Copy caption / Show video / Posted. Posting straight to the platforms is not in yet (needs a posting service or each platform's developer approval).
3. **Business → Shoots** — "✨ AI edit" on a shoot opens the editor with it.
4. **Op** — `schedule_post`. Quick menu places: AI Editor, Schedule posts.

Old test guarded: r89 (Social tab row now also has AI Editor, Schedule).
