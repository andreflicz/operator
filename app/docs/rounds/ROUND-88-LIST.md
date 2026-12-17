# Round 88 — 4.20.0

Code: `src/js/32z9c-r88.js`, CSS block `/* ===== ROUND 88 ===== */`, `mac/main.js` (calm screens can breathe). Test: `scripts/e2e/r88-test.js` (16).

1. **Past touches** — Log center has a "when" picker (Today · Yesterday · 2 days ago · 3 days ago · 📅). Touches logged there go on that day until you set it back (20 min max). The ⌄ touch menu on a client has it too (one-shot). Quick ✓ elsewhere is always today. Op's `log_touch` already took a date.
2. **More client colours** — 24 swatches. Clients without a picked colour get one nobody else has (current ones stay).
3. **Today → Clients widget** grows to fill the empty space next to a taller widget (rows spread out).
4. **Business tabs** — Setup is a gear at the far end of the tab row (also when a tab is picked). Log center: Clients/Leads, Who needs a touch/Recent and List/Calendar in one level row, same style; counts + when-picker on the row under it.
5. **Your time** — "+ Log time" moved next to the title; no empty footer row; solid tiles, brighter text.
6. **Held reels** — a held client's weeks don't count toward Reliability (while held, and a released hold keeps covering its weeks + 2 weeks before). Weeks that come back after a hold are catch-up, not "late".
7. **Reach out → Log center** — "to reach out to" counts and the "Reach out to clients / leads" tasks open the Log center (clients or leads).
8. **Top right** — just the bell and one quick-menu button (shows ♪ bars while music plays). Quick menu: Command View, Op, Reset, Log time, Inspiration, Mind view, Level, Settings; music play/next/volume (+ holiday playlist); "Go to" places you pin (Edit); links (Files, Meta Ads, Drive, your AI; no GHL).
9. **Sidebar works like the tabs** — click a section: it moves to the top, its tabs list under it (the picked tab's sub-tabs under that), the rest slide away; ‹ brings them back. Today has no tabs so it stays normal.
10. **Settings is a gear** next to ☰ (the Settings row is gone; still there when the sidebar is collapsed).
11. **Reset** — stops the app's music (and Apple Music if no calm music is set); breathing is just a bigger, brighter orb with a ring and a count, nothing else on screen ("I'm here" fades in after one breath); same background on every screen; other monitors breathe in sync ("Breathe in / Hold / Let it go"); "Leaving behind" removed.
12. **Journal → Reset section** — a Reset type; each Reset saves every question with your answer (and what you did after). Old Reset entries moved in.
13. **Holidays automatic** — looks follow the date (Christmas Dec 1–25, New Year, Halloween, Thanksgiving, etc.). Settings: Automatic / Off + birthday. "Let's set you up" fills itself in (country from time zone, main holidays off).

Old tests guarded: r73, r74 (Command View is in the quick menu), r76 (holiday playlist button in the quick menu), r78 (double-click picks a non-Reach task), r79 (Settings gear; no manual holiday pick), r87 (Reset saves Q&A).
Not verifiable here: other-monitor breathing windows, Apple Music pause.
