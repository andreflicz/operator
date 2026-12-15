# Round 87 (4.19.0)

**Code:**
- `src/js/32z9a-r87.js`: Streaks, meals, Schedule, XP, sub-tabs
- `src/js/32z9b-r87b.js`: Reset
- `mac/main.js` + `mac/preload.js`: calm screens on the other displays, `calmOpen` / `calmClose`

**Tests:**
- `scripts/e2e/r87-test.js` (17)
- No new failures in r54–r86. These older tests were updated where the change was on purpose:
  - r70, r86: XP and Reset
  - r81: the Your rules check
- Mac app test: 33 pass.

## Streaks
- **Your rules is gone**, along with the "social nights a week" cap. Saved rules stay in the data and are no longer shown. Yes/No answers no longer count nights out.
- **"Should I say yes?" is now "Before you say yes"**, and the box is redone:
  - one big line: "What did they ask you to?"
  - icon chips: Going out / A date / Family / Work / money / A favor
  - When and At
  - Check gives a clear verdict ("Go for it." / "Not this one.") with the reason, plus I'm going / Pass.

## Schedule: the whole day
- The line runs from wake-up at the top to **Bed** at the bottom (your bedtime, or 11 PM).
- Each gap is as long as the time between, so the day fills the page.
- The "now" light sits exactly where you are in the day. Past stops fade; the light doesn't.

## Meals are their own alarms
- **Breakfast, Lunch, Dinner** each have:
  - a time and a length
  - their days
  - a switch (Calendar → Alarms, one card each)
  - a heads-up when they start ("Lunch. Eat something real.")
- **Lunch is out of Work hours.** Your old lunch time and length moved over. The work setup points to the Lunch alarm.
- Any routine block called Breakfast, Lunch or Dinner became that meal. The routine has no Lunch preset, so no doubles.
- Meals show on Schedule and Calendar → Day. While you eat, Op treats it like lunch (no check-ins).
- Op can set them (`set_meal`).

## XP
- Opens on **Progress**, with Progress on the left and Quests on the right. The quests pill on Today still opens Quests.

## Sub-tabs
On Personal, Business, Focus, and any page with a tab row:
- Pick a tab and the other tabs slide away while it moves to the left.
- Its **own sub-tabs line up on the right** and work from there:
  - Health: Overview · Weight & fuel · Training
  - Journal: Entries · Boards · Memos · Vault · Ask Op
  - XP: Progress · Quests
  - Focus → Tasks: Overview · Backlog · Content
- **☰** (left), or clicking the tab again, brings every tab back.
- The tab row has no limit on how many tabs it can hold.

## Reset: a takeover
- **Where it starts:** the Reset button on Today (under the weather). It glows on a rough day.
- **What happens when it opens:**
  - The window goes full screen.
  - Every other screen turns into a slow sky with a breathing light and your "going after" lines fading in and out. Esc there closes them.
  - Your calm music starts. Set it in **Settings → Reset**.
  - You get a dark, slowly moving aurora with your vision board faint behind it.
- **The steps:**
  1. **Breathe**: 4 in, 4 hold, 6 out, three times (or "I'm here").
  2. **Get it out**: a big quiet page. The prompts change slowly: What happened? What's actually bothering you?…
  3. **Make sense of it**: "What's in the way right now?" and "What's one thing in your control?"
  4. **Remember**: your vision board, your why (going after / leaving behind), and "Something to tell yourself".
  5. **One thing**: the first five minutes of one task (Pomodoro), or "Rest instead. Tomorrow's yours."
- **Afterwards:** it saves as one journal entry. The line you told yourself shows on Today for three days.
- **Settings → Reset:**
  - calm music (Apple Music playlist or song)
  - cover all my screens
  - start with breathing
  - show my vision board
  - start a Reset
