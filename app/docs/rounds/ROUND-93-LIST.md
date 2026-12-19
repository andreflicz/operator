# Round 93 — 4.25.0

AI Editor as one thing (beta) + real posting through Zernio.

## AI Editor (Social → AI Editor) — `src/js/32z9i-r93.js`
- One screen, two columns. Left: **1 What we're making** (client → niche, length, brief, reference video),
  **2 The footage**, **Make the edit**, **3 The cut**. Right: **Teach it**, **What it's learned**, drafts.
- Niches: Contracting / Supermarket-retail / Personal brand. Client picks the niche (guess: food/market/store → retail,
  else contracting; "Me" → personal). Changing it is remembered on the client (`c.r93Niche`).
- Brain = imported doc (`S.brain`, `S.brainAt`) + dated rules `S.rules [{id,date,text,scope,from}]`. Prompt gets the doc,
  "use the <niche> playbook", and only general + this niche's rules (newest win).
- Reference video: frames (4–8) go to Op before the clips; told to match structure/pacing, not content.
- Footage: type "Key Food shoot Dec 18" → client + date parsed (Dec 18, 12/18, 2026-12-18, today, yesterday) →
  `operatorApp.edFind` searches /Volumes/* (+ Movies/Desktop/Documents) for Client / date folders. Several matches → pick.
  Links a matching shoot log. Or Pick a folder.
- The cut: notes box → **Redo with these notes** (notes kept on the draft) → then "Make that a rule for next time?".
- **Export for Premiere**: FCP7 XML (xmeml v4), 1080×1920 @30, each clip its own rate (23.976 → 24 NTSC), Scale to fill,
  linked audio, captions as sequence markers + `.srt`. Written to `<footage>/Operator edits/`. Render the draft still there.
- **Teach it**: Op asks up to 3 questions if the rule is vague, then says the rule back (editable), picks where it applies
  (every video / a niche), flags conflicts; Add to the brain → dated in the log (delete with ×).

## Schedule → Zernio
- Loads Zernio accounts (`zn:accounts`); account chips replace platform chips; Post now / Schedule.
- Upload: presign → PUT (progress) → POST /v1/posts with scheduledFor + timezone (or publishNow). Zernio posts it, Mac off ok.
- Client remembers its accounts. Rows show Scheduled on Zernio / Posted (+ Open link) / Failed (notification). No local
  "time to post" alarm for Zernio posts. Delete cancels on Zernio. No key → says to add it in Settings → Social; old
  reminder mode still works.

## Mac (main.js / preload.js)
- `ed:find`, `ed:writeEdit`, edProbe returns fps; `zn:accounts`, `zn:post`, `zn:get`, `zn:delete`, `zn:progress`.

## Tests
- r93-test.js 13/13. r91-test guarded (new editor header; shoot log goes into the prompt). Compare r72–r92: no new failures.
  Phone tests pass. mac-app-test 33 PASS. Not verifiable here: real drive search on a Mac, Zernio upload, Premiere import.
