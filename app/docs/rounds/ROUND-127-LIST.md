# Round 127 (4.58.0): Studio and the clients are one thing

Second pass of his "check over the app" request ("how Studio works with the rest of the app / clients"). No notes.
Swept all 30 screens and tabs with a read-only copy of his data at two window widths: no errors, nothing overflowing.

| Found | What changed |
|---|---|
| 26 finished Studio videos, and every client "Behind" on reels (Key Foods 2/10 this month, the rest 0). Finishing a video never counted toward the client's plan: he had to tick the reel by hand on the client. | **Done in Studio counts one toward that client's reels** (the plan line named reels / videos), on the day it was finished, once. Taking the video back out of Done uncounts it. No extra pop-up: "… is done · Undo" stays, and that Undo uncounts too. Clients without a reels line and his own videos count nothing. |
| Videos finished before this version | Not counted by themselves (he may have ticked them already). The client's page shows **Count N** for this month's uncounted ones: his call. |
| A client's page and card said nothing about its videos | Client page → Overview has a **Studio** block: finished this month, what's waiting (to review · waiting on you · being edited), **Open** (Studio on that client: Review if something's to review, else Queue, else Make) and **New video** (Make, on that client). The client's card on Business → Clients gets a green **Studio** tile when something is going on; a click goes there. |

Decided without asking: counting is automatic on Done (not on Post), because "finished" is when the work for the client is
done; Post has its own list.

Not built this round (kept for the next): thumbnails on Post, the phone's view of a client's videos.

Files: `src/js/32z9zv-r127.js`, ROUND 127 CSS block, `scripts/e2e/r127-test.js` (7 checks). Mac build comes with Round 128.
