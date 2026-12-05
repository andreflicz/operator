# Round 82 (4.14.0)

Code:
- `src/js/32z92-r82.js`: goals, check-ins, clients, Today, reopening, notifications, time capsules, work alarm, crosshair, settings search, phone data.
- `src/js/32z93-r82orbit.js`: Orbit and the Mind fixes.
- `mac/phone.html`: the You tab.

Tests:
- `scripts/e2e/r82-test.js` (23)
- `scripts/e2e/r82-phone.js` (7)

The Nov 27–28 items were already done in 4.13.0 and are not repeated here.

## Goals
- Monthly revenue: hitting the goal now raises it by a real step, at least +$2k or +25% rounded up to $1k (hit $7k, next is $9k). It used to go up only $1k. The ring now counts from where you hit it, so it doesn't sit at 88%.
- A goal that was already bumped by only $1k gets the bigger step once.

## Money check-ins
- Any sheet taller than the window scrolls inside itself. Before, the weekly and monthly check-ins couldn't scroll.
- The weekly and monthly check-ins open one step at a time:
  - The current step is open.
  - The steps after it show only their headers.
  - Finished steps are folded.
  - Click any header to open that step.

## Clients
- Each client has a Settings page: business, contact, phone, email, MRR, billing day, package (with "Use package price as MRR"), stage, start date, back-since date, Pause / They left, and Remove.
- **Bring back** button on paused and past client cards and in their Settings. It reactivates them and records the date.
- Add client now goes through the lead pipeline. The lead form has "They already said yes" checked, so the lead is created, marked Won, turned into a client, and opened on their Settings page.
- Today's Clients widget is redone as one list: total MRR, number active, number behind, and who to reach out to. Each client row shows their MRR, this week's deliverables, their next touch, and a touch button.

## Today
- Widgets pack together: each one keeps its own height, and the next widget that fits fills the space under a short one. No more tall empty cards next to short ones.
- This week & consistency is compact. The 6-month map is a strip, and the chart is shorter.

## Opening the app after closing it
- The lag came from frames queued while the window was closed: a loop could queue itself up to 64 times, so all the copies ran at once on wake. Each waiting frame is now queued once, gets a real id, and can be cancelled.
- Social numbers refresh every 15 minutes and when you come back. Before, they refreshed only once a session, which is why follower notifications arrived days late.
- Anything that came in while you were away, or in the first 25 seconds after opening, shows as one "N new while you were away" card that opens the list.

## Time capsules and entries that come back
- One comes back per day at most.
- It opens with an unsealing animation and a cleaner card: how long ago you wrote it, long text folded, and the thread folded to its latest entry.
- The writing box only appears when you tap "Add to it". Bringing it back is a separate choice.
- Journal → **Came back** lists everything that came back and what's coming back next.

## Work alarm
- Snooze for 5, 10, 15 or 30 minutes, or 1 hour.
- **Shooting** goes straight into shooting mode.
- **Not today** stops work alarms for the day.

## Settings
- Crosshair: Accent, White, Black, High contrast or Just a dot, in Small, Medium or Large. Every style has a dark or light outline, so it shows on light backgrounds.
- Search box at the top of Settings. It finds any setting by name, jumps to it and highlights it.

## Mind and Orbit
- Names no longer blink every 5 seconds. The map rebuilt itself every 5 seconds and every label faded out and back in. A rebuild now keeps what's on screen.
- Locking in from Mind doesn't pin you to whatever task was lined up.
- **Orbit** is the Focus planet's own view:
  - The sun sits in the middle with today's tasks as 3D rocks circling it. This week's tasks are on an outer ring.
  - A belt of dust blocks the sun's light.
  - Finishing a task burns its rock into the sun with a burst. The dust thins and the sun gets brighter, until "Clear skies".
  - Drag to turn it any way, scroll to zoom, click a rock for Done, Start, Lock in on it, or Open.
  - When you're locked in, the sun shows the timer.
- You get to Orbit from:
  - the Orbit button in Tasks
  - the Focus planet in Mind
  - locking in from Mind
- It's no longer a "tasks look" in Settings.
- Looking all the way around Mind (over the top of the sun, from underneath) was done in 4.13.0.

## iPhone
- New **You** tab, also opened by tapping the XP card:
  - level, rank and XP bar
  - XP today, this week and all time, plus overall rating
  - ratings by area
  - streaks
  - the journal: write; tap an entry to read all of it and its thread, and add to the thread; filter to what came back
