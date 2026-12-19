# Round 96 — 4.28.0

Code: `src/js/32z9o-r96.js`, `mac/main.js` (shoot:open/close windows), `mac/preload.js`, `mac/phone.html`. CSS ROUND 96.
Test `r96-test.js` (8). Phone tests now start with `window.__noStart = true` and switch tabs with `window.__go(tab)`.

- Routine: the + says "Routine" / "Alarm"; every alarm sheet opens the Routine sheet: Wake up, Work hours, Workout (new,
  `state.focus.r96Workout`), Breakfast, Lunch, Dinner — time, switch, day dots, Every day / Weekdays / Weekends / Work days.
  No one-time alarms (old ones removed, except event alarms). Calendar Routine card gets a Workout line. Phone Routine
  lists Workout too.
- Calls / meetings / shoots on the calendar always get a heads-up (15 min, shoots 60 min) if none was set.
- Shooting mode: starts by itself when a shoot on the calendar begins (isShoot or "shoot" in the title; NFC tag as
  before); takes over the Mac (in-app purple overlay + `shoot:open` windows on other displays); mutes wake-up, work
  hours, meals and workout while on; first click/key at the Mac (after 4 s) = home: ends it, Op says welcome back + how
  many videos were recorded.
- Phone: splash, Start screen of Metro tiles (Now, Tasks, Calendar, Content, Personal, Op, More) with live lines; each
  section's tabs move to the bottom bar next to the Start button; purple theme while shooting; Now tile green when locked in.

Not done yet: shoot document viewer (waiting on the template), one phone link that works without the VPN.
