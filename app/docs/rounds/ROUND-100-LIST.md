# Round 100 — Operator 4.32.0 (the phone, on site)

- **Phone Shoot shows the Mac's doc:** the hub prefers a shoot with something in it (doc, videos, notes): next one coming up, else the latest in 14 days. Tabs only for shoots with something in them (+ the open one), each with its date, and a "+" (pick client + day → `shootNew`). One-time cleanup of empty past/today shoots the old client tabs made (`business.r100Clean`).
- **"+ Just recorded" on top** (logs a video that wasn't planned → "Also recorded"), then the doc's videos. No doc pasting, notes or "plan a video" on the phone.
- **Phone calendar like the iPhone's:** month grid (dots per event, today in red, selected day filled), the day's list under it (time, end, colour bar), ‹ › and Today, swipe between months. Call `calMonth`.
- **Client journals on the phone:** More → Clients → Journal on each client: their entries + add one (types). Call `cliJournal`; saves via `journalAdd` with clientId.
- **Op's look on every chat** (Mac Make / Review / questions / Teach, phone Edit): his orb next to his messages, the same bubbles and input.
- Tests: r100-test (9); r99 phone check updated (empty shoots don't get tabs).
