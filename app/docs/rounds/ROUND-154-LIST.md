# Round 154 (4.85.0): the workers report to him, can't start without what they need, and fix their old work

Morning of Dec 26. His words:
- "i want the workers to update the bad stuff / procedures / videos / scripts whatever they've done once we update, so the
  videos that the editor made or the scripts that the script writer made should be updated."
- "please make sure that the bots cant be turned on without the things they need. Keys/API access/logins/separate
  computer or browser"
- "I also want the workers to have their own report / questions for me so that the product is better. I am the boss they
  report to. Make sure the phone reflects that"
- "i dont want to risk getting my IP or account banned. Maybe there's another way we can browse the internet… I do want
  him to just check the stats on our content/ads, but then to do the same for research. Maybe there's another API key or
  something cheap"
- Note `my4j4les80n78`: "in business tab, the rainbow thing in the bottom right is lifted for some reason, its' weird."

## What changed
1. **A worker can't be switched on without what he needs.** Each worker's Settings starts with "What he needs": a row per
   thing with a dot (green ready, red missing, amber optional) and a button that fixes it (Sign in, Connect Meta, Add
   Apify key, Link, Pick footage…). Turning a switch on with something missing opens a sheet that says what is missing
   instead of switching. A worker that is already on and loses something waits and says "Needs …" (he is not switched
   off). Same on the phone: the switch comes back with what is missing, and Team shows "Off · <what is missing>".
   - Every worker: Claude Code on this Mac, signed in (checked with `claude auth status`, without blocking the app).
   - Editor: the video engine and a footage folder that is really there.
   - Analyst: a key to read numbers (Meta or Apify). Optional: both keys, each client's Instagram linked.
   - Builder: the app's source on this Mac. Op: the hands (optional).
2. **Every worker reports to him.** A Report tab per worker: his questions for the boss, what he made before the update,
   "He says" (notes he leaves), what he did. Workers → Overview has "Questions for you" (all workers, in the team's
   order) and "Reports" (a line per worker). The questions also count on the Workers badge and in "Your green light".
   - Questions are short and useful: the client's Instagram, what the client sells most and to whom, how the captions
     should sound, our approach. A worker may also ask one himself after a job (`"boss":{…}` in his answer).
   - An answer is used straight away (Instagram is linked, caption style and approach are saved, a fact is added to the
     client) and is part of that worker's next prompts. Skip holds a question for 30 days.
   - Phone → Workers → For you: one question at a time under "Waiting on you" and Op. Reports starts with "Your team": a
     row per worker that opens his report (needs, old work, what he says, what he did).
3. **Old work is brought up to date after an update.** Everything a worker makes is stamped with how he worked at the
   time (`R154_PROC` + the client's approach, caption style and the boss's answers). When that changes:
   - Script writer: drafts are written again by the new rules (a hand-edited draft is never touched; the old text is kept
     and "Old one back" returns it).
   - Copywriter: captions are first checked by rule, with no AI (hashtags, first line, emojis, a repeated opening). Only
     the ones that fail are written again; his own captions and posted videos are never touched.
   - Editor: videos still in Review are listed with the reason (nobody asked for it / repeats another / made before the
     update) and three buttons: Redo (a note and a full edit), Keep, Take out (asks once and remembers the turn-down).
   - Setting per worker, "What he made before an update": By himself / Ask me / Leave it. Default: scripts and captions
     by themselves, videos ask first.
4. **Research with nothing signed in.** The signed-in research window of Round 149 is gone (it used his own session).
   - His own posts and ads: the Meta key (official, read-only).
   - Accounts to watch on Instagram: Meta Business Discovery (official: followers, posts, likes, comments, views).
   - Top TikTok and Instagram videos for a trade's words, and watched TikTok accounts: an Apify key (free plan, pauses
     when the month's free use is gone). Only two listed Actors can be started and every run has a cost cap. At most one
     pull per client per 20 hours.
   - Every Claude Code run the app starts refuses pages of Instagram, TikTok, Facebook and Threads (a deny list plus a
     line in the system prompt), so nothing is fetched from his Mac's IP by accident.
5. **The ball on Business** stays in its corner. A row of video tiles had scrolled under it and it stepped aside. Now
   whatever still scrolls passes under it; it only moves for a fixed bar or the very end of a page.

## Decided for him
- Old work: scripts and captions fix themselves, videos ask first.
- Apify for TikTok/Instagram trends (cheapest that needs no card); Meta for everything of his own.
- The Analyst can't be switched on without at least one of the two keys.
- A worker that loses something waits instead of being switched off.
- Phone order in For you: Waiting on you, Op, then the team's questions one at a time.

## Files
- `src/js/32z9zzx-r154.js` (new), `src/styles.css` (Round 154 block), `mac/main.js` (Apify route, sign-in check,
  social deny list; the research window removed), `mac/preload.js`, `mac/phone.html`, `src/js/32z9zzu-r151.js` (the ball).
- A round that changes how a worker works must raise his number in `R154_PROC` (see CLAUDE.md).

## Tests
`r154` 22 checks. Regressions r120–r153: none new. Updated for intended changes: r151 (Report tabs, the badge counts
questions), r149 (no signed-in pages, new settings rows), r146 and r144 (phone: questions under Waiting on you and Op).

## Not checked on the real thing
- Apify and Meta Business Discovery calls are written from their documentation and were never run with a real key
  (there is no Apify or Meta key on this Mac yet).
- Checked for real: Claude Code 2.1.358 on this Mac refuses a page fetch on the deny list (tried on harmless sites).
- The phone on a real iPhone, and a real re-edit started from "Redo".

## Still open (next round)
Three notes of Dec 26: `my4ixcapuc9l9` (see the bots; editing styles), `my4j2o01ghx2e` (Op and his birthday, the Good
morning, his personality), `my4jdn1buwszo` (everyone aware of what is going on, Op as the personal assistant, a colour
per worker, talking to a worker one on one).
