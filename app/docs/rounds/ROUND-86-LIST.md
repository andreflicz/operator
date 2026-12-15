# Round 86 (4.18.0)

**Code:** `src/js/32z99-r86.js`

**Tests:**
- `scripts/e2e/r86-test.js` (15)
- No new failures in r54–r85. These older tests were updated because the change was on purpose:
  - r62: the Journal's own tabs drop to the next line when the row is full
  - r80: Streaks are a list; the calorie goal is one line once set
  - r81: these tests open the week editor first
- Fixed r68's test file, which a comment from Round 85 had broken.
- Mac app test: 33 pass.

## Schedule: one line
- Personal → Schedule is one line, top to bottom: the times, and what you'll be doing.
  - It shows your wake-up, your routine and habits, work (or shoot), lunch, breaks, events, your plan, Train, and bed.
  - A glowing light marks now. Past things fade. Habits check off right on the line.
- ‹ › step through days.
- **Edit my week** opens the old week editor (seasons, presets, days off, the next two weeks); **← Done** closes it.
- ✨ Routine is there too.

## Streaks: a list
- The streaks you track are rows: icon, name, today's status, days in a row, and an on/off switch.
- The rest sit under **Add** as one-tap chips.
- Start a streak is a plain list instead of a grid of cards.
- Today's standard lost its box and its grey explainer line.

## Health: the calorie goal
- **When it's not set**, three quick answers: your weight, what your days are like (desk / on my feet some / active) and how hard you want to go (maintain / easy / steady / hard).
  - It shows what you burn, what to eat, and about how much that is a week.
  - **Set it** saves it. **Work it out with Op** asks Op to do it with you; Op can now set it (`set_calorie_goal`).
- **Once it's set**, the big card goes away. One line remains, "2,100 a day · 900 left today", with Change.

## Today
- **Vision board:** the box takes the board's shape and the board fills it, with no empty bands.
- **Clients:**
  - a header row (Client · This week · Next touch)
  - the week as "2/6" with a slim bar
  - columns that line up at any width; Next touch hides when the widget is half-width
  - a more solid card

## Journal: Lists
- There is a **List** type next to Starred and Updates.
  - With List picked, the box asks for one thing per line.
  - The entry shows as a bulleted list.
- Leading "-", "•" or "1." are tidied away.

## Reset (for a rough day)
What helped when the day went bad: getting off the phone, journaling, calm music, then doing one thing. Reset does that in order:
1. Your **calm music** starts (an Apple Music song or playlist you set once, right in Reset).
2. A quiet box to **get it out**. It saves as a journal entry titled Reset.
3. **One small thing:** the first five minutes of one task (Pomodoro, task staged).

Where Reset shows up:
- **On Today:** when your journal says the day's been rough (shitty, stressed, overwhelmed, can't focus…), the nudge becomes "Rough day. Reset…". It doesn't come back once you've done it that day.
- **Also on:** the Journal page (next to Came back), the right-click menu, and Op (`start_reset`).

## Tab row
- Personal's tab labels never wrap. When the row is full, the Journal's own tabs drop to the next line.
