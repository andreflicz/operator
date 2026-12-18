# Round 89 — 4.21.0

Code: `src/js/32z9d-r89.js`, CSS block `/* ===== ROUND 89 ===== */`. Test: `scripts/e2e/r89-test.js` (7).

1. **Today** — no line of text under the Reset pill.
2. **Reset start** — "Get comfortable." then 3 · 2 · 1, then the first breath. Other screens go calm when breathing starts.
3. **New Year look** — Dec 26 through Jan 2 (Christmas through the 25th).
4. **Sidebar** — stays a plain list (R88's tab list on the side is off); sections use the page's ☰ tab row. Settings gear stays top left.
5. **Social** — same tab row as every other page (☰, picked tab slides).
6. **Focus orbit** — "Focus page" button removed (✕ does the same).

Old test guarded: r88 (sidebar stays a list; Reset count starts after the moment).

## 4.21.1 — Op "couldn't reach my brain"
Code: `src/js/32z9e-r89b.js`. Test: `scripts/e2e/r89b-test.js` (4).
- Cause: mostly not the key. Answers over 25 s were cut off, and a busy/overloaded blip failed on the first try.
- Op now waits 45 s (75 s searching) and retries blips up to twice (slow, busy, 5xx, no answer, model gone → re-pick).
- Key/credit problems: R70 notification with a button to the key box (unchanged).
- Anything else: plain line + notification (once an hour) with **Check**: tests the helper and the key, says which it is, opens the key box if the key's bad.

## 4.21.2 — the "tool name" error
- Cause: two Op tools were both named `start_reset` (since 4.18.0); Anthropic rejects any request with repeated tool names, whatever the key.
- R86's Reset tool renamed `rough_day_reset` (bug fix in 32z99-r86.js); `start_reset` is the Inspiration reset again.
- Requests drop repeated tool names before going out. "Check" now also asks Op a real test question with all his tools and shows Anthropic's error text if it fails.
