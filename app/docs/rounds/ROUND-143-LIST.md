# Round 143 (4.75.0): his notes of Dec 25, 5:37–5:42 PM

| His note | What was done |
|---|---|
| "why is the queue all the way at the bottom" | A bug. In Studio → Queue the Editor switch (added in Round 129) took the queue's place in the page grid, so the list fell under the whole chat. The switch now sits on top of the list, level with the chat. The phone had the same order (workers first, queue last): its queue list now comes first. |
| "I want the Script section to be somewhere that we can also just make scripts, not just a general chat, like a button and it'll make scripts for us based off notes / videos we have or we sent from online" | Scripts opens with a **Make scripts** card: 3 · 5 · 10, "What about?", a box for a link or words from online, one button. It uses the client's notes, documents, videos, rules, Instagram and the Analyst's brief (shown as chips), never repeats what they have, and puts the scripts straight in the list. Nothing goes through the chat. A pasted link is read on the Mac (public pages); if it can't be read it says so and writes nothing. The scripts list moved up under the card (newest 8, "Show all"); "What Op knows" is under it. Also on the phone (Edit → Queue → Make scripts). |
| "On phone the queue review section is fucked. I see things in review that should be in queue" | On the phone, Review now holds only videos waiting for him. A video being made again shows in the Queue (with "v2"), and its card leaves Review as soon as it goes back in line. The Review count matches. (Round 112 had kept them in Review on purpose.) |
| "Still no text to speech like Claude on the phone" | A mic button in the phone's text boxes (journal, notes, Op, review notes, Make scripts, the edit chat): tap, talk, tap. The recording goes to the Mac, which turns it into text with the same ears as the Mac's mic button, and the words are added to the box. |
| "For some reason the phone journal has a headline section" | Not found: the phone's journal has no headline box in the code (types, client, text, Save). Asked him which part he means. |

## New in the shell
- `main.js`: `/api/hear` (phone voice note → text, same code as `ed:hear`), `web:text` (reads a public https page for the Script writer; private addresses refused by `stFetch`). `preload.js`: `webText`.

## Tests
`r143` 13 checks (Mac page + the real phone page with a stand-in microphone). Updated for intended changes: r131. Regressions (31 suites) clean after that.

## Not verified on the real app
- The phone mic on a real iPhone. A browser only gives a page the microphone over a secure (https) link, so it needs the private Tailscale link; on the plain Wi-Fi address it says so and the keyboard's own mic is the fallback.
- A real link read (Instagram and TikTok often refuse readers; then it asks for the words to be pasted).
- A real Script writer answer from the Make scripts button.
