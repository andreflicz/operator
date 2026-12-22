# Round 117 — 4.48.0: Op's questions as cards with options (like Claude)

His ask (chat 12/21): "Can you make the questions in the chats more obvious / more like claude with options and what not"

| What | How |
|---|---|
| Op asks with options | Every Op prompt (the editor session, its manual step 10, the Op chat) now asks as `? question` + `- option` lines (`— what it means`, `(recommended)`, `(pick any)`). |
| Mac chat | Op's questions become a card under its message: each question with numbered options (recommended one marked, a short description), "Something else…" to type your own, and Send. One question: tapping an option sends it at once. Several: pick (or type) each, then Send: one message "Question? Answer" per line. Answered cards stay with your pick ticked. |
| Older-style questions | Numbered questions at the end of a message get an answer box each; a yes/no question ("Want the logo at the end?") gets Yes / No. |
| Phone | The same cards in the phone's Edit chat and Review (`edAnswer`). |

Tests: `scripts/e2e/r117-test.js` 8/8. Not checked live: how well Op sticks to the format in a real session (the old
numbered style still shows as cards).
