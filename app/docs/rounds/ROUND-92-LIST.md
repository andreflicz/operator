# Round 92 — 4.24.0

Code: `src/js/32z9h-r92.js`, `mac/phone.html` (Personal tab), CSS `/* ===== ROUND 92 ===== */`. Test: `scripts/e2e/r92-test.js` (17; phone talks to the real app).

1. **Personal → Standard** (was Streaks; tab id still `streaks`): ring with today's count, one list — Deep work (goal picker inline), Workout, any tracked lines you add (auto), your own lines (tap the circle) — each with days in a row; "+ Add to the standard" (auto lines or your own); last two weeks; quote at the bottom.
2. **"Before you say yes" removed** everywhere (`r80AskHtml`, `r81RulesHtml` return '').
3. **Personal → Streaks** (new tab `challenges`): the commitments (run cards, start list). Presets: 75 Hard (Soft/Medium gone), No Nut November, New Year 31 added; Eat clean 30, 66 days, Monk 90 dropped. "Your streaks in numbers": running, finished, finish rate, days kept, best run, restarts, and a day grid per streak.
4. **Routine** (Calendar → Day → Routine): says what it is, new lines follow your work days, Work days / Every day / Weekends, "I tick it off" vs "Just on the calendar".
5. **Edit my week**: reel-due days marked in the two-week strip (client colour dots + count) and whose reels land on each weekday under the column.
6. **Calendar**: reels show as the client (count, short name, client colour; full name on hover). Phone calendar + tasks: client name + colour dot.
7. **NFC tags**: new steps "Shooting at a client" (shooting mode + today's shoot log), "Log a touch with a client", "An app update (say it)", "A journal entry in a section (say it)"; client/section picked on the step. Starters: A client, App update.
8. **Phone Personal tab** (was You): Today (the standard, tick your own), Health (Log a workout, food, weigh-in — moved from More → Log), Journal, Streaks (tick today's rules), Level. More is now Clients, Alarms, Tags.
9. **Phone Op**: "It's an app update" button removed.
10. VPN: no code change. Already in Settings → Your iPhone (R78): Tailscale VPN On Demand, or the home Wi-Fi address for a home-only icon. Away from home the phone needs Tailscale to reach the Mac.

Old tests guarded: r80, r81, r86, r87 (Standard/Streaks split, ask removed), r77-phone, r82-phone (journal + app update moved).
