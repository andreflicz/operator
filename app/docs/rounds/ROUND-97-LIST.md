# Round 96.1 + 97 — Operator 4.29.0

## 96.1
- iPhone: **one link** — username + password sign-in (Settings → Your iPhone on the Mac; scrypt hash only, 8 tries / 15 min lockout), token saved by the phone; **Tailscale Funnel** on/off so the same link works with or without VPN. Over Funnel only the login token works (not the 6-digit code); /api/video too.
- iPhone: **+5 / +15 min** on a break.
- iPhone: loading screen you can actually see (orb + "Lock in.", min 1.6 s).
- Mac Content: tabs always visible (focus mode hid them → stuck on Studio); Studio's Make·Queue·Review sit in the tab row.

## 97 — the shoot guide (src/js/32z9q-r97.js)
- Content → Shoot is now the shoot doc: pick a shoot (or + New shoot), paste the doc / attach the file (PDF, Word) / start from the template. Template read by a parser (Op rewrites odd docs into the template, PDFs too).
- Overview, each video (type, goal, on camera, length, reference, script, shots, edit notes), interview questions, B-roll list, footage reminders.
- Tick shots / B-roll / questions, mark videos **Recorded** (same tick as the shoot's planned videos + edit queue), **live ideas**, **Edit the doc** as text (ticks kept).
- **Edit with Op**: queues the AI editor with the script + notes + overview as the brief, the length, and this client + day's footage.
- Phone Content → Shoot: same guide (ticks, recorded, ideas, Edit with Op, paste a doc). Phone call names: guideTick, guideRec, guideIdea, guideEdit, guideRead.
- "Get the editing engine" → "Set up the editor (one-time download)" (it downloads ffmpeg).
- Phone polish: cards, buttons, section fade-in.

## Tests
r97-test (10). Note: r94-test and r95-test crash on the 4.28.0 base too (they open the editor under Social, moved to Content in 4.27.1) — need rewriting for Content.

## 4.29.1
- Content tabs: clicks always landed on Studio (tabs carried data-tab, the action read data-id). Fixed in r95c + click test.
- "Set up the editor" showed even with ffmpeg installed: Content never asked the Mac. r95ToolsHtml now checks first (r97). Test added.

## 4.29.2
- Calendar routine: Workout is a real row like the meals (time, days, its own switch) instead of the odd button under the card; Workout shows on Calendar → Day / Schedule.
- Breakfast (yellow 🍳), Lunch (green 🥗), Dinner (coral 🍝), Workout (blue 🏋️) each have their own colour + icon on the day and in the Routine card. Day blocks use k = breakfast/lunch/dinner/workout (src 'meal'/'workout'); r87 test updated.
