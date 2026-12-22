# Round 118 — 4.49.0: Facebook + Instagram post through Meta Business Manager (Zernio out of the way)

His ask (chat 12/22): "We post for our clients strictly thru business manager. Zernio cant do that for us. Implement
something else, and if need be we'll just do the Meta API, and eventually just remove Zernio from the equation all together"

He chose (questions before the round): an Instagram post that's late because the Mac slept still goes out up to 2 h late,
later than that it's Missed and waits for him · Zernio stays only for TikTok / YouTube (and only with a key) · ship this
without waiting on anything else (Round 117 had landed in the meantime).

| What | How |
|---|---|
| One key for every client | A Business Manager **system user** token (never expires) pasted in Content → Post. `mac/helpers/meta.js` lists every Page assigned to that system user (`/me/accounts`, paged) and the Instagram linked to each Page. Page tokens stay in the main process; the key sits in `~/Library/Application Support/Operator/meta.token` (600). Pages the system user can only view are named, not offered. |
| Facebook Reels | `/{page}/video_reels` start → rupload (resumes from Meta's byte count if the upload breaks) → finish. Now = PUBLISHED; Later 10 min–29 days ahead = SCHEDULED on Meta (Mac on or off); outside that window the Mac posts it. |
| Instagram Reels | `/{ig}/media` (REELS, resumable) → rupload → wait for FINISHED → `media_publish` → permalink. Meta can't schedule Instagram, so the Mac does: it uploads + processes 15 min ahead and publishes on the minute; keeps the Mac from idle-sleeping when one is due. |
| Missed | More than 2 h late (Mac off / asleep): "Missed" with the reason, Post now / New time (Mac + phone). A notification says so. |
| Post sheet | Same sheet; the client's Page + Instagram are picked by name. Later + Instagram: "your Mac posts it at that time". Toasts say who posts it. Upload % as before. Posts show Posting… until Meta says they're out, then Posted with the link. |
| Cancel | × on a scheduled Meta post cancels it (a scheduled Facebook reel is deleted on Meta). |
| Test posting | In the Meta card: a 4 s clip; Facebook keeps it as a draft then deletes it, Instagram uploads it and never publishes. |
| Zernio | Never used for Facebook / Instagram now. Still the route for TikTok / YouTube if its key is saved; old Zernio posts are still checked. Stats (Social) still read through Zernio: the key's steps already ask for read_insights + instagram_manage_insights so stats can move to Meta later without a new key. |
| Phone | No "Zernio" words; Missed shows the reason + Post now (`postRetry`). |

Files: `mac/helpers/meta.js` (new; staged to Resources/app by stage.js and mac-build.py), `mac/main.js` (zn:* now route
Meta first, mt:* calls), `mac/preload.js`, `mac/phone.html`, `src/js/32z9zm-r118.js`, CSS block ROUND 118.

Tests: `scripts/e2e/r118-meta-test.js` (the module against a fake Graph + rupload server: 44/44, run with
`ELECTRON_RUN_AS_NODE=1 /Applications/Operator.app/Contents/MacOS/Operator scripts/e2e/r118-meta-test.js`),
`scripts/e2e/r118-test.js` (Mac page + phone, stubbed app: 19/19).

Not checked live (no key yet): real Meta responses. Meta's docs disagree on whether a system user token can use the
Instagram resumable upload (the Content Publishing table lists it; the upload page says "app user"). If Instagram refuses
it, meta.js switches to the linked Page's own token by itself (tested). Client Pages shared to his Business Manager may need the app to
have Advanced Access for pages_manage_posts / instagram_content_publish (App Review) — Test posting will show it.
