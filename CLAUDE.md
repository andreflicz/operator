# Working on Operator — read this first

Andre's Mac app "Operator" (focus, business, money, health, journal, with Op, the voice assistant) plus an iPhone page.
He sends a list of updates; you build a **round**: code + tests + Mac build + push + send the zips. Be thorough: every
item on his list gets handled or explicitly flagged. Talk to him plainly, no jargon, short.

## Save tokens
- Don't read big files whole. `grep -n` for the function you need, then read ~30 lines around it.
- Don't read `app/docs/HANDOFF.md` or old round lists unless a task needs that history. The latest
  `app/docs/rounds/ROUND-NN-LIST.md` (highest NN) tells you where things stand.
- Never open `app/dist/*.html` (built output, ~3 MB) or `app/src/styles.css` whole (12k+ lines).
- Probe behaviour with a tiny Playwright script instead of reading code paths end to end.

## Layout
```
app/src/js/manifest.json   load order; every file shares ONE scope (one closure: NOT on window. Anything main.js
                           calls with executeJavaScript must be set on window: `window.fn = fn;`)
app/src/js/32zXX-rNN.js    one or more files per round, layered on top (newest last in the manifest)
app/src/styles.css         all CSS; each round appends a "/* ===== ROUND NN ===== */" block at the end
app/mac/                   Electron: main.js, preload.js, phone.html (the iPhone page), stage.js, install-operator.sh
app/scripts/build.py       src → dist/command-center-2.html
app/scripts/e2e/           Playwright tests (rNN-test.js per round, common.js helpers), compare.sh
app/docs/rounds/           ROUND-NN-LIST.md: what each round changed (write one per round)
```

## How code is changed (the override pattern)
Never edit old round files unless fixing a bug there. Add a new round file at the end of the manifest and wrap:
```js
fn = (function(base){ return function(){ const r = base.apply(this, arguments); /* … */ return r; }; })(fn);
```
- Clicks: `data-action="name" data-id="…"` → `ACTIONS.name(el, e, id)`.
- `renderView()` redraws (DOM morph). `persist('focus'|'tasks'|'business'|'finances'|'journal'|'profile'|'settings'|'standards')` saves.
- `afterRenderHooks.push(fn)` runs after each render. Sheets: `addSheetOpen(id, htmlFn)`, `addSheetRefresh(id)`, `addSheetClose(id)`.
- `showToast(text, {icon})`, `uiConfirm`, `escapeHtml`, `todayStr()`, `addDays`, `fmtDateShort`, `arr(x)`, `uid()`.
- In `String.replace` with HTML that may contain `$`, pass a function as the replacement.
- Grep a name before declaring it (clashes happen). One-time migrations go in `setTimeout(…, 0)`.
- Op's tools: push to `OP_TOOLS`, handle in an `opRunTool` wrapper. Phone calls: wrap `r72PhoneCall(name, args)`.
- Workers: a round that changes how a worker works (his prompt, his rules) raises his number in `R154_PROC`
  (`src/js/32z9zzx-r154.js`) and adds a line to `R154_NEW`: that is what makes him go over what he made before.
  A new thing a worker can't run without goes in `r154Needs`. Never let the app sign in to, or fetch pages of,
  Instagram/TikTok/Facebook (his words: "i dont want to risk getting my IP or account banned").
- Frames: since R83 `requestAnimationFrame` is one scheduler (idle = 1 fps, asleep = waits); keep cancel working.

## On Andre's Mac (where rounds are built now)
This repo is a Claude Code project: open Claude Code in `~/Documents/operator-repo` and type `/round` to build a round
from his App updates notes (the skill is in `.claude/skills/round/`). No Node/npm here, so:
- His notes: `cd app && python3 scripts/updates.py` (notes newer than the last round's commit; `--all`, `--since
  2026-12-20T22:48`, `--json`). It reads the installed app's storage read-only.
- Tests: `T=new bash scripts/mac-test/rt.sh dist/command-center-2.html r114 r113` (the installed Operator.app runs as Node,
  `scripts/mac-test/index.js` stands in for Playwright and drives Chrome). Regressions:
  `bash scripts/mac-test/compare.sh HEAD r113 r112 …` (prints NEWFAIL / NEWSTOP only). `SOFT=1` logs a missing step and
  carries on. Never run tests while `mac-build.py` runs (load makes them time out).
- Mac build: `python3 scripts/mac-build.py ~/Downloads/Operator-<last>-arm64.zip <scratch folder>`, then copy the new zip to
  `~/Downloads`. He installs with `bash ~/Downloads/install-operator.sh ~/Downloads/Operator-X.Y.Z-arm64.zip`.
- Video editor engine: `app/mac/engine` (opfx; README.md = the editor's manual, RULES.md = his editing rules). Test it with
  the app's Python: `~/Library/Application Support/Operator/Editor/py/bin/python`, `OP_FOOTAGE` and `OP_FX_CACHE` set
  (never run it with the repo as the working folder: it makes a `_cache` there). Real edit sessions:
  `~/.claude/projects/-Volumes-T9/*.jsonl`; their memory: `~/.claude/projects/-Volumes-T9/memory`.
- Push: gh (in ~/.local/bin) is signed in as andreflicz and git uses it, so `git -c push.negotiate=true push origin main` works.
- The "No Mac here" notes below are from the cloud container days: here you CAN check real Mac things (the installed app,
  his files, his drives), but never change his own folders or footage.

## A round, step by step
1. `cd app`, create `src/js/32zXX-rNN.js` (+ add to manifest.json), CSS block at the end of styles.css.
2. `python3 scripts/build.py`
3. Write `scripts/e2e/rNN-test.js` (copy the shape of the latest one; `window.__op.ev(code)` runs code in the app).
   `node scripts/e2e/rNN-test.js dist/command-center-2.html`
4. Regressions against the last release: `bash scripts/e2e/compare.sh HEAD r72 r73 … rNN` builds HEAD as the base and
   lists only NEW failures. Known flaky (fail on the base too): r54 "after hours", r62 Op window, r55 + menu, r58 two
   ticks, r64 Listening, r71 full screen, r72 #24. When a change is intentional, update the old test (guard it).
5. Screenshot what changed with a quick Playwright probe (`scripts/e2e/.out/` is scratch) and look at it.
6. Mac build: bump the version in `mac/package.json` (line 4) and `mac/package-lock.json` (lines 3 and 9), then
   ```
   cd mac && node stage.js && rm -rf out && npx electron-builder --mac dir --arm64 --x64 --publish never
   for d in out/mac-arm64 out/mac; do P=$(find $d -path "*uiohook-napi/prebuilds" -type d | head -1); find $P -mindepth 1 -maxdepth 1 ! -name 'darwin*' -exec rm -rf {} +; done
   (cd out/mac-arm64 && zip -qry ~/Operator-X.Y.Z-arm64.zip Operator.app) && (cd out/mac && zip -qry ~/Operator-X.Y.Z-x64.zip Operator.app)
   cd .. && xvfb-run -a node scripts/e2e/mac-app-test.js     # expect 33 PASS
   ```
   (First time in a fresh container: `cd mac && npm install`.)
   On Andre's Mac there is no Node: `python3 scripts/mac-build.py <last arm64 zip> <out folder>` instead (arm64 only).
7. Write `docs/rounds/ROUND-NN-LIST.md`, commit on **main** with the session trailer, `git -c push.negotiate=true push origin main`.
8. Send him both zips + `app/mac/install-operator.sh` + a few screenshots. His install line:
   `bash ~/Downloads/install-operator.sh ~/Downloads/Operator-X.Y.Z-arm64.zip`

## Things to know
- No Mac here: real-device things (talk key, NFC, notifications, the helper) can't be verified; say so when it matters.
- Andre's lists come from App updates (often Op's write-ups: "Andre wants…" + "His words"). Messages repeat across days:
  merge repeats, and drop items an earlier round already did (check the latest ROUND lists).
- Design taste: minimal, level, symmetrical, no small grey explainer text, fits the rest of the app, looks good.
- Don't bring back: GoHighLevel, reports outside Social, Op live mode, client cycles/lifecycle tasks.
