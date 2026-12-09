# Round 83 (4.15.0)

**Code:** `src/js/32z94-r83.js`, plus `mac/phone.html` (night card, App update button).

**Tests:**
- `scripts/e2e/r83-test.js` (20)
- `scripts/e2e/r82-phone.js` (now 11, including the night card and App update button)

The Dec 7–8 messages repeated each other, so they're merged into one list here.

## Slow / choppy
- **What was wrong.** In the background (idle) and while the window was closed, a frame waited on a timer, and cancelling it cancelled nothing. Loops that restart themselves (the Command Center's sky, Mind, Orbit) started another copy every time they were restarted. The copies piled up, so the app got slower and choppier the longer it ran.
- **Fix.** Frames now go through one scheduler. Cancelling a frame always cancels it, and after the window was closed each waiting frame runs once.
- **Command Center.** While it's open, the app underneath stops drawing: the app and Mind are hidden and their animations are paused. Nothing in the Command Center uses backdrop blur. Mind doesn't draw under the Command Center or Orbit.
- The "Break's over" flash no longer catches clicks.

## Command Center: breaks
- When you're locked in, there's a **Break** button. It offers 5, 10, 15 or 30 minutes right there, then shows **Back to work**.
- A break that runs over counts up (+1:36) and shows "Break's over" with a Back to work button. Before, it sat at 0:00.

## Alarms on the iPhone
- Settings → Op → **Alarms on your iPhone** (ntfy): install the free ntfy app, subscribe to your private topic, and send a test.
- These go to the phone: the wake-up alarm, the work alarm, break's over, reminders, and any notification the Mac shows. Wake-up, work and break's over are sent at top priority.

## iPhone app
- **Now** has a night card: your alarm with **Change** (set a new time, e.g. 7:20), plus **Going to sleep**, and **I'm up** / **Snooze** while asleep or when the alarm is going.
- **Op** has an **It's an app update** button, which files what you typed straight into App updates (marked 📱).
- Everything you say to Op on the phone now goes into his log. If he didn't file an app update, it shows under App updates → "Not in App updates yet".

## App updates
- **Pin** an update: it stays at the top whatever range you're looking at.
- **"N journal entries look like app updates"** opens a review: tick the ones that are, and they move to App updates. The rest are never suggested again.
- A journal entry's ⋯ menu has **Move to App updates**.
- Op has a `journal_to_updates` tool ("tag the ones in my journal that were meant to be updates").

## Money
- "Something off?" (I got paid, mark what came in or went out) is always at the top of the weekly and monthly check-ins. Before, it was folded inside a step.
- In Spending's "Repeats every month" list, each bill has:
  - **Cancelled**: off the finance calendar, and the bank won't put it back. It shows in a Cancelled list, with a warning if it charges you again.
  - **Monthly / Yearly**: a yearly bill is on the calendar once a year, and its amount follows (×12, or ÷12 going back to monthly).
- Op has `cancel_bill` ("I cancelled Milanote") and `bill_cycle` tools.
- A client's payment follows their cycle: change when they started, and their payment day moves with it.

## Not done
The 7:20 AM alarm asked for at 11:53 PM on Dec 8 was already in the past. The phone can now set it (Now → Change).
