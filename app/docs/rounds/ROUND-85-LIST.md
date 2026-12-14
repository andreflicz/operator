# Round 85 (4.17.0)

**Code:**
- `src/js/32z96-r85.js`: Your time, wake-up songs, XP, the client backlog click
- `src/js/32z97-r85b.js`: packages, posting days, right-click
- `src/js/32z98-r85c.js`: Calendar → Day (routine, habits, plan), nudges

**Tests:**
- `scripts/e2e/r85-test.js` (25)
- No new failures in r54–r84. These older tests were updated where the change was on purpose:
  - r58: package month view
  - r60: Personal tag
  - r68: right-click menu
  - r72 #13: XP now in Personal
  - r84: claim count
- Mac app test: 33 pass.

## Today
- **Your time** (Focus · Shooting · Break · Off · Awake · Asleep): the "this week" lines wrap instead of running out of their boxes. The widget takes the whole row once, six across.
- **Nudges** work like the 🍅 "first five minutes" card. You get one quiet card at a time, pointing at what you've left longest:
  - the journal, after 2+ days
  - your vision board
  - Inspiration
  - the first five minutes on a task (starts a Pomodoro with the task staged)

  They never show while you're locked in or in a mode, never before 8 AM or after 10 PM, and at most once every two hours. ✕ hides that kind for the day. They don't come through Op.

## Alarm
- **Wake-up songs:** in the alarm's Apple Music picker, **+ Add** builds a list. With two or more, each morning plays the next one. A playlist works as one entry; it already played whole before.

## XP
- XP is now a **tab in Personal**, after Wish List. The quests chip, "Your card →" and Op open it there.
- Progress: **Today's XP** sits next to Today, by area. It lists what you earned today, or the quickest quests if nothing yet.
- Work stats:
  - **Reliability** comes first. It mixes deadlines met, client weeks on time, and how many clients are on pace in the Log center. It replaces the separate Deadlines.
  - **Focus** comes next. **40 hours a week is 100**, averaged over the last 4 weeks.

## Client backlog
- Clicking a client's name opens the client.

## Right-click, redone
Instead of a list of every button on the card, it shows one menu for what you clicked:
- **A client's week:** One more done, Week done, Put on Today, Open the client, Hold/Resume reels
- **A client:** Open, Log a touch, Hold/Resume reels, Client backlog, Stage
- **A package:** Open, Duplicate, Make it Business/Personal
- **A calendar day:** New event, Plan this day
- **A Today widget:** Bigger, Smaller, Edit Today, Hide
- **Anywhere else:**
  - Lock in / Shooting, or Break / Lock out
  - New: task, event, journal
  - Go to: pages
  - Plan tomorrow, Day recap, Ask Op, Select all, Full-screen

## Packages
- **Business** and **Personal** each have their own section (heading, count, + New). Every card carries its tag.
- **Posting days by weekday:** each deliverable gets Mon–Sun toggles, one-tap Mon–Fri / M/W/F / Every day, and a time.
  - A week preview shows what posts when.
  - Picking days sets the "a week" count.
  - The plan, the client's content calendar and posting reminders follow those weekdays at that time.
- Packages already set up by day of the month keep it. "By day of the month" / "By weekday" switches between the two.

## Calendar → Day
Calendar has **Month · Day**. Day is a timeline, hour by hour:
- **What's on it:**
  - wake-up
  - work hours, as a band, with lunch and the break
  - your **routine**
  - timed events
  - your **plan**
  - bedtime
- **Routine** (✨ Routine): blocks or habits with a start and end, the days they happen, and a 🔔 heads-up when each starts.
  - Presets: Lunch, Gym, Walk, Read, Meditate, Deep work, Wind down.
  - Habits get a check-off on the day, and a count of days in a row.
- **Plan a day:** tap an empty hour, name it (or pick a task), and choose a length. A heads-up comes when it starts.
- Today / Tomorrow jump buttons. Plan tomorrow is also on the right-click menu.
- Op has `add_to_routine` and `plan_day`.
