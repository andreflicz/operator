# Round 149 (4.81.0): the Editor stops making slop, the Analyst researches, every worker has settings

His words (Dec 25): "The auto-editor is making videos that my clients have made before / not relevant / bad videos. I want
the analyst to search up internet trends and videos not only for future scripts to give to the script writer. We should
also have settings for each bot so they arent overworking and makign a bunch of slop. I want to be able ot see the work
the analyst is doing, it should be doing deep research on social media trends (using google AI deep research/doing its
own) and also scouring social media for new ideas/trends."
Later the same night: the Analyst should cross-check their posts against the videos in Post; and "There should be a work
around… you can run in the background on accounts that are logged into to research the trends".

His answers: Google Deep Research too · ideas need his OK first · no daily limit, but as a setting · research once a week.

Found in his data (flags only): 3 of the Editor's 7 videos were free ideas nobody asked for; no client had an Instagram
set, so nobody knew what a client had already posted, and a posted video could never be found.

## 1. The Editor
- **Ideas wait for his OK.** Workers has "Ideas for the Editor": title, client, tap to read the script, **Make it** or ×.
  The Editor only makes filmed scripts and ideas he approved. "Your green light" counts them.
- **Free ideas are off** (a video nobody scripted). A switch brings them back, only when "Ask me" is off.
- × asks why (Already made · Not relevant · Not good enough · Just no). The reason is remembered per client and given to
  the Script writer and the Editor. A video of the Editor's in Review has **Not this** with the same reasons (it goes to
  Deleted videos).
- Every new script is checked against what we made, what is on their Instagram and what he turned down; a repeat is
  dropped before he sees it (Done lately says which and why). No AI is used for this check.
- The Editor's brief now lists their own Instagram posts, what was turned down, what works right now (research), and a
  bar: if it looks like one of those, is not about their own work, or is weaker than their best video, don't deliver.

## 2. Settings for each worker (tap a worker's name)
- Editor: Ask me before he makes an idea · Waiting for review per client · Videos a day · A day per client · (Free ideas).
- Script writer: Scripts to film per client · Ideas for the Editor per client · Scripts a day.
- Copywriter: Plans the day and time.
- Analyst: Trend research Off / Weekly / Daily · Depth Quick / Deep · Reads Instagram and TikTok · Sign him in ·
  Google Deep Research (key).
- Defaults: ask first, no daily limits, research weekly and deep.

## 3. The Analyst's research (Workers → Research, per client)
- **His own:** up to 15 web searches (6 on Quick) through the Claude plan, knowing what was made, posted and turned down.
- **Google Deep Research:** a Google AI key saved on the Mac (never shown to the page). Google gets the business, its
  trade and our video titles, not our notes on the client. The report is read into the same shape and kept whole.
- **A pasted report** works the same way (⋯ → Paste a report).
- **The research window:** a browser of its own inside Operator. He signs in to Instagram / TikTok there once; the
  Analyst then opens pages in the background (their profile, accounts he lists under ⋯ → Accounts to watch, and searches
  for the trade), one at a time at a reading pace, and reads what is on them. Only instagram.com, tiktok.com,
  youtube.com and facebook.com open in it. A page that asks to sign in is said so on the card with a Sign in button.
- The card shows: summary, Trends (how it is done, how it fits them, source link), Ideas, Avoid, and the Searches, pages
  Read on social, Sources and Full report behind it; when, how, and how long it took.
- It goes to the Script writer (footage ideas for the Editor, shoot ideas for the shoot), to the Editor's brief, to Op.
- Weekly per client by itself (when the Analyst is on and the Mac is idle), or "Research now".

## 4. Is it posted?
- A client with no Instagram set asks for it on the Research card ("@their Instagram" · Read it).
- The Analyst's match is no longer only "same first words": a post whose caption says the same thing in other words, or
  carries the video's title, counts. The video leaves Ready to post by itself and Done lately says so.
- ⋯ → "Check what is posted" reads their profile now.

## 5. The phone
- Workers → For you: the ideas first, with Make it / No (No asks why). Workers → Reports: the research per client.

## Shell
- `main.js`: `gg:*` (Google key, start, poll), `sc:*` (the research window: open, read, clear), and a web search that
  asks for more searches gets more turns. `preload.js`: the same, exposed.

## Tests
`r149` 21 checks (Mac and phone). 

## Not verified here
- Google Deep Research with a real key (built from Google's current docs: agent `deep-research-preview-04-2026`,
  header `Api-Revision: 2026-05-20`).
- The research window on real Instagram / TikTok (never signed in from here), and how much those pages give up.
- A real web research run through his plan (the tests use a stand-in answer).
