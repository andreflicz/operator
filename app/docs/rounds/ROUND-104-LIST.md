# Rounds 102–104 — Operator 4.34.0

Built on Andre's Mac (Claude Code), from App updates since 4.33.0 plus the chat.

**102 · The Studio session**
- Make pairs a shoot doc with its clips. The clips are locked: Op only opens those (`r102Ok`), and a wrong search can't swap them.
- Op logs each clip once (contact sheet, sharpness, transcript) and it's kept on disk (`edMemo`, `ed:clipLog`). The queue shows every step.
- Transcripts come from macOS itself (`mac/helpers/op-listen.swift` → `res/op-listen`, no Homebrew). Script lines are matched to what was heard.
- Contact sheets of long clips jump to each frame (about 10x faster).

**103 · The editing engine**
- `ed:render3` + `r103*`: LUT grade (10-bit log clips only), 23.976, zooms / push-ins, word-by-word captions with coloured words, the off-camera bubble, title bar, labels, stamps, badges, checklists, emoji, logo, B-roll over the voice, levelled voice. Op directs it all in the cut list.
- Every render is listened back to, and Op gets the words that weren't heard.
- A kit per client (Make): B-roll folder, videos to match (Op sees them first and compares), logo.
- Premiere XML: real frame rate, zooms, B-roll on V2, graphics as one transparent clip on top.
- `Editor/seed.json` (on the Mac only) links LUTs / a kit once.

**104 · App updates**
- The journal ball opens the note box again; + on Shoot opens a new shoot. (r101-test passed without checking it: fixed.)
- Studio length: "Any length" (`len` 0) next to the set ones.
- Notes for the Algorithm: on Algorithm, under each video in Review, and on the phone (Content → Edit → Review).
- Upload footage (Shoot tab, or ask Op): finds the card, takes that day's clips, sorts them into client / day + calendar name / video (by "Mark recorded" times), copies and checks them. Never deletes or overwrites.
- Op: `studio_status`, `studio_redo`, `upload_footage`, `open_on_mac` (apps, files, websites; scripts are only shown in Finder).

**Not done:** Op moving the mouse, typing and seeing the whole screen. Waiting on Andre's decision.

Built with `scripts/mac-build.py` (no Node on this Mac), arm64 only: there is no x64 zip for 4.34.0.
Tests: r104-test (16). r101, r94 and r95 updated. No new failures against 4.33.0 in r83, r88–r100. r90, r92, r94 and r95 still have checks for screens later rounds replaced; they fail the same way on 4.33.0.
These ran through a small stand-in for Playwright in Chrome, not Playwright itself. mac-app-test was not run (needs Node).
