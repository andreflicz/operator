# Round 84 (4.16.0)

**Code:** `src/js/32z95-r84.js`, `mac/main.js` (Tailscale check no longer blocks the app).

**Tests:**
- `scripts/e2e/r84-test.js` (22)
- `scripts/e2e/r84-perf.js` + `scripts/e2e/heavy-seed.js`: timings with a heavy, lived-in amount of data. Pass a second build to compare.
- No new failures in r54–r83. Mac app test: 33 pass.

## Speed
Measured with 900 journal entries, 600 tasks, 2,500 Op messages and 12 clients (before → after, ms):

| | Before | After |
|---|---|---|
| Typing in the journal, per key | 18.4 | 2.6 |
| Today | 90 | 43 |
| Social | 100 | 41 |
| Journal page | 34 | 21 |
| Op opens | 66 | 50 |
| Startup | 923 | 899 |

What was slow and what changed:
- **Typing.** Two old listeners shrank the journal box and measured it on every key, which made the whole page lay out twice per letter. The box (and Op's) now sizes itself with CSS.
- **Today.** The widget packing read one widget's height, wrote it, then read the next, so the page laid out once per widget. Now it reads all the heights, then writes them.
- **Dates and numbers.** Every time and amount built a new formatter. There is now one per format. That's most of what Op's chat cost to open.
- **Floating orbs.** The journal orb re-blurred what was behind it on every frame. While you type, the decorative loops hold still.
- **Mac app.** At startup the app asked Tailscale for its status in a way that froze every window for up to a few seconds. That check now runs in the background.
- The files weren't moved around. Moving 200 files changes nothing about speed and risks breaking things. The slow parts were fixed instead.

## Tasks
- Pick a day for a task and the time fills in as **11:49 PM**. You can change it. This applies to new tasks, a changed day, Op's tasks and the task form. Old tasks are left as they were, and clearing the time keeps it clear.

## Op
- Tapping his light (bottom left) **opens him big**, with your chats. While he's listening or talking, a tap still stops him.

## XP: Quests
- The Quests page was still there but hard to reach. Now:
  - Your level card on Today has a **⚔️ 3/10 quests** chip (with "2 to claim"), and it opens Quests.
  - "Your card →" and asking Op to open XP or quests both land on **Quests**. How XP works is still on the ? and under Progress.
- Each quest shows its reward. Deep work shows progress (1h 10m of 4h).
- A finished quest shows **Claim**, and **Claim all** appears when there are several. A claimed quest says Claimed. XP still counts the moment you do the thing; Claim is the collect moment.
- Op has `claim_quests`.

## Client backlog: holding reels
- Each client has **Hold reels** (with an optional why). While held:
  - their reels say **On hold**: no due date, not late or missed, and off Today
  - the card says "Holding their reels · since … · why" and "N owed when you resume", and the count shows "· N held"
  - their pace doesn't turn them red
- **Resume:** this cycle's weeks get their dates back. Older ones are owed, due a week apart from today.
- Op has `hold_client_reels` ("hold Batusha's reels, we're waiting on the job").

## App updates: only real feedback
- Things you said that weren't about the app got filed. One was even filed with Op's own "I can't write that one up" note.
  - A write-up that says it isn't feedback is never filed.
  - Anything the app files on its own has to read as feedback about the app.
  - What you file on purpose always goes in: the phone's It's an app update button, File, "mark that as an update" and the journal review.
- The "I can't write that one up" entries were cleaned out of App updates.
- The **"N journal entries look like app updates"** review came from last round (Op's `journal_to_updates`). It was matching old, normal journal entries. Now it only looks at the last 30 days, and only at entries that really talk about the app and ask for something.
