---
name: round
description: Build an Operator round from Andre's App updates notes (or a list he gives) — read the notes, ask him questions, code, test, Mac build, commit, report. Use when he says "/round", "update the app", "look at the app updates", or gives a list of changes for Operator.
---

# Build a round of Operator

Read `CLAUDE.md` first (layout, the override pattern, "On Andre's Mac"). Work in `app/`.

## 1. What he asked for
- `python3 scripts/updates.py` lists his App updates notes since the last round's commit (`--since <ISO time>` or
  `--all` if he points elsewhere). Add anything he wrote in the chat.
- Read only the newest `docs/rounds/ROUND-NN-LIST.md` to see where things stand; drop notes an earlier round already did
  (`R108_LOG` in the `src/js/32z9z*.js` files says which note ids are done) and merge repeats.
- If a note is about video editing: read the real edit sessions (`~/.claude/projects/-Volumes-T9/*.jsonl`, newest
  first) and `app/mac/engine/README.md` / `RULES.md` before changing anything.
- Make a short numbered list: each note → what you'll change, in his words.

## 2. Ask before building
He wants questions before a round. Use AskUserQuestion for anything where his answer changes what you build (layout
choices, which of two readings he meant, what matters most). 1–4 questions, plain words, a recommended option first.
Skip only if every note is unambiguous. If he said he's away or asleep: decide sensibly and list the decisions at the end.

## 3. Build
- New round file `src/js/32zXX-rNN.js` at the end of `manifest.json` (newest letter after the last one), CSS block
  `/* ===== ROUND NN ===== */` at the end of `styles.css`. Engine changes go in `mac/engine`, main-process changes in
  `mac/main.js` / `preload.js`, the phone in `mac/phone.html` (keep the phone in step with the Mac).
- Mark each handled note in `R108_LOG` (`Object.assign(R108_LOG, { '<note id>': ['done'|'partly', '<version>', '<what changed>', '<where to go>'] })`)
  so his Check tab stays current.
- `python3 scripts/build.py`.

## 4. Test (this Mac: no Node)
- Write `scripts/e2e/rNN-test.js` (copy the latest one's shape). `T=new bash scripts/mac-test/rt.sh dist/command-center-2.html rNN`.
- Regressions: `bash scripts/mac-test/compare.sh HEAD r<NN-1> r<NN-2> … r99` → only NEWFAIL/NEWSTOP matter. A STOPPED
  that passes when run alone is load, not a bug. Intentional changes: guard the old test.
- Look at what you changed: screenshot it (the test can `app.screenshot`) and Read the picture.

## 5. Ship
- Version: `mac/package.json` line 4, `mac/package-lock.json` lines 3 and 9 (next minor, e.g. 4.45.0 → 4.46.0).
- `python3 scripts/build.py && python3 scripts/mac-build.py ~/Downloads/Operator-<last>-arm64.zip "$TMPDIR/opbuild"`,
  copy the new zip to `~/Downloads`. Don't run tests during the build.
- `docs/rounds/ROUND-NN-LIST.md`: each note → what changed, tests, what couldn't be verified.
- Commit on main with the session's trailer lines; `git -c push.negotiate=true push origin main` (if it fails for
  sign-in, say so once: he runs `gh auth login`).
- Update the project memory (what he decided, lessons) — not what the code or round list already records.

## 6. Tell him
Short and plain: what changed per note, what you decided for him (if anything), what you couldn't check, and his
install line: `bash ~/Downloads/install-operator.sh ~/Downloads/Operator-X.Y.Z-arm64.zip`.
