# Round 151 (4.82.0): Workers as its own page, Op as a worker, the bell

His two App updates notes of Dec 25 (11:42 PM and 11:57 PM) and what he asked for in the chat that night.

## What he asked for → what changed

1. **"I liked the bottom right circle thing to be a bit bigger, its too much in the corner interfering with mac's note thing."**
   The round ball is full size again (64) and back at its old place on every page, Content included (Round 148 had made it
   small and pushed it into the corner there, where it set off the Mac's Quick Note). So it still never covers a button, it
   now steps aside by itself: when a small button, link or field would be under it, it moves up until it is clear.
2. **"I want workers to have their own tabs with subtabs that are relevant to them" + "I wanted Workers to have their own tab
   on the left side, outside of content."**
   Workers is its own page in the left menu, right under Content (Content no longer has a Workers tab). A tab per worker:
   Overview · Analyst · Script writer · Editor · Copywriter · Builder · Op. Sub-tabs:
   - Analyst: Research · What's working · Daily report · Settings
   - Script writer: Scripts (a line per client, opens that client's scripts) · Ideas for the Editor · Settings
   - Editor: Ideas (to approve) · His videos · Settings
   - Copywriter: Captions (what is ready to post, with its caption and planned time) · Settings
   - Builder: Report · Settings
   - Op: Tasks · Done · Settings
   Each worker's settings (the limits from Round 149) are on his Settings sub-tab; "Name and how he works" opens his sheet.
   Overview is short: your green light, the four, Op, the computers, done lately. A number on a tab and on Workers in the
   left menu = things waiting for his OK.
3. **"'their videos' and 'their instagram' should just be linking their instagram."**
   One Instagram tile on a client's page: type their @ and press Link (it is saved and read). Linked, it opens their posts
   as before. What the Analyst learned from our own finished videos is one button inside that sheet.
4. **"for 'our offer' also add just how we approach the client… run and gun / story telling / edits. Not every client is the same."**
   "Our approach" right after Our offer: Run and gun · Storytelling · Edits · Talking head · Educational · Behind the scenes
   (pick any) plus a line of his own. It is the first thing every worker and Op read about that client.
5. **"for the AI editor at the top right, just put that into a section in the top right / part of notifications, and add a
   section for workers there too."**
   The edits pill by the bell is gone. The notifications have an Editing section (what is in line, running, ready to review;
   a row opens the video) and a Workers section (what waits for him, what each worker that is on is doing; a row opens that
   worker's tab). The bell glows while an edit is running.
6. **"make an 'op' bot, like a general bot that does general task for me."**
   Op is a worker: type a task, he does it on the Mac (files, apps, the web), one task at a time. Before deleting, sending,
   posting or paying he stops and asks; Yes carries on where he stopped. What he did is under Done and in Done lately. The
   phone has an Op card (For you): give a task, answer Yes or No. A task that was running when the app closed does not
   start again by itself.
7. **"I have a gemini plan, I'd prefer it uses my gemini plan."**
   Research menu → "Deep Research in Gemini": the prompt is copied, Gemini opens in his browser (his plan), and the sheet
   waits for the report to be pasted back. The weekly research and "Research now" always run on his Claude plan; a saved
   Google AI key only runs when he picks "Google Deep Research by key" himself (Google bills that key per run).
8. **"at the top of overview whenever theres something, its always messed up with the accent color of the app."**
   The top of Focus → Overview is calm now: no green frame or green timer next to buttons in the app's colour. The running
   task's Done is the one filled button, in the app's colour; the buttons next to it are quiet. Both looks (classic, Orbit).

9. **"keep working on the worker bots… Make them more efficient, better at their job."**
   - Each writing worker (Script writer, Copywriter, Analyst) has "How hard he thinks" on his Settings: Auto (follows Op's
     model), Fast (Sonnet, light on his plan) or Deep (Fable). They all ran on Op's model before, Fable by default.
   - The Analyst holds new trend research for a client while 4 or more ideas for that client still wait for his OK.
   - The Copywriter reads the Analyst's research for that client (hooks and hashtags that work now).
   - A task for Op that names a client comes with what we know about that client.
   - The number on Workers in the left menu counts only what the workers wait on him for (ideas to approve, Op's questions).
   - Captions list: what still has no caption first, then by planned day.
10. **The ball, part two.** Next to a whole column of small buttons (the Post list) there is no clear spot at full size, so
    there it goes a little smaller (51) into the page margin, 72 from the bottom (Round 152), out of the Mac's corner.
11. **The "something is here" glow in the left menu and the glow under the main buttons** were the default amber whatever
    colour he picked. They follow the app's colour now.

## Decisions made for him (he was away)
- Under the hood Workers is still Content's "workers" tab; the left menu item opens it and Content hides it.
- Op runs one task at a time and may run next to an edit. Default thinking: Fast (Settings → Deep for hard ones).
- The Gemini route is by hand (paste the prompt, paste the report back): his plan covers the Gemini app, not the paid API,
  and Google blocks sign-in inside other apps' windows, so nothing in between can be automated safely.
- The colour fix is my reading of his sentence; if he meant something else it is one CSS block ("the top of Focus").

## Tests
- `scripts/e2e/r151-test.js`: 24 checks (Mac + phone).
- Older tests: the ones that read every Workers card on one page set `ui.r151W = 'full'` (r132 r133 r136 r138 r139 r140
  r141 r147 r149); r119 sets `ui.r151Pill` (its checks read the old pill); r148's ball check expects full size.

## Could not be checked here
- Op doing a real task on the Mac (the test stands in for Claude Code). His hands need the permissions under
  Settings → Op → Op's hands.
- Gemini itself (never opened under his account from here).
- The phone page on a real iPhone.
