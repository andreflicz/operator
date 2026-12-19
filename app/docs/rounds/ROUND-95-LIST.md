# Round 95 — 4.27.0

Code: `src/js/32z9l-r95.js`, `mac/main.js` (Round 95 block before Zernio), `mac/preload.js`, `mac/phone.html`; small edits in
`32z9k-r94.js` (no hard-coded name: `r95Name()`, `r95Book()`, `r94ChatSys()` is a function now) and `32z9i-r93.js`.
CSS `/* ===== ROUND 95 ===== */`. Test `r95-test.js` (16); `r94-test.js` updated for the new run.

## Op edits like Claude in chat (`r94Run` replaced)
- A tool loop (`aiCall` with 5 tools, so no web search gets added): **files** (list / find_shoot / find_sounds),
  **look** (info: date + camera · sheet: contact sheet · frames · scores: per-second blur + motion), **listen**
  (transcript with word times via whisper.cpp · beats: tempo, beat grid, drop — computed in main.js, no installs),
  **render** (preview + a contact sheet of the render to check), **finish** (writes XML / .srt / cut list, or `ask`).
- System = how to work + the Algorithm (Always + niche + lessons) + the user's sound folders. Task = client, niche,
  length, footage + clips, brief/doc (PDF as a document), song, sounds, reference, shoot log, chat, redo + last cut list.
- Images kept only in the last 3 tool results; max 48 steps, 4 renders. Cancel works between steps.
- `ask` → status **waiting** ("Waiting for you" in Queue, notification); any answer in chat re-queues it with the answer.
- Main: `ed:ls`, `ed:info`, `ed:sheet`, `ed:scores` (blurdetect + signalstats), `ed:beats` (autocorrelation + grid fit),
  `ed:tools`, `ed:whisperSetup` (finds an installed whisper.cpp; else `brew install whisper-cpp` + ggml-base.en),
  `ed:transcribe`, `ed:findAudio`, `ed:sounds`, `ed:render2` (cuts → captions overlaid → song (from `in`, gain, fade)
  + sound effects (adelay) → amix + limiter). Paths limited to /Volumes and home (no hidden/Library).
- XML: picture + clip audio (A1), song (A2), sound effects (A3), caption markers, Time Remap for slow-mo.

## You just talk to Op
- Make = Op first (big chat with Document · Song · Sound · Reference), "This video" + Footage beside it.
- Chat actions: set, find, make, redo, approve, cancel, rule, **use** (the video you mean, from the list of all videos),
  **new**, **song** (by name in your sound folders — you pick songs, he never does), **sounds**, **niche** (add one).
- Works the same from the phone (Content → Edit) and from Op anywhere (`ai_edit` tool).

## Algorithm (right side of the tab row): Always · Niches · Lessons
- Always = Part 1 + beta rules scoped "general"; Niches = Part 2 + custom niches (`r91S().niches`) + their rules;
  Lessons = beta rules + the doc's Part 3, each tagged Always or a niche. Teach it box on the left.

## Other
- Editor tab row on the line, Make · Queue · Review left, Algorithm right; tool status chips (engine, transcripts,
  "Find my sounds") in the row.
- Sound folders: found on any drive (`ed:findAudio`), confirmed once in a sheet (`r91S().setup.audio`).
- Review: attach row (document, song, sound, reference) in the chat; **Done** (was Approve) → Posting.
- Updates: the pin button is gone.
- For anyone: the user's own first name (profile) everywhere the editor talks; nothing tied to one person's drives.
- Phone: waiting videos show Op's question + an answer box in Queue; "Done".

## Tests
- r95 16/16, r94 22/22; compare r72–r95: no new failures; phone tests pass; mac-app-test 33.
- Checked here with real ffmpeg: contact sheet, scores, beats (120 and 97 BPM test tracks exact), render with
  caption + song + sound effect + slow-mo. Not checkable here: whisper on a Mac, a real Opus run end to end, Premiere import.
