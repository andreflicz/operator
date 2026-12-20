# Round 106 — Operator 4.36.0

From App updates, 12/20 1:03 PM to 1:48 PM (ten notes).

- **Ads are one video** with stages: Hooks → Offer → Body → CTA, each variation ticked by itself. Docs already read as four videos are merged (ticks kept). "Edit the doc" writes the stage in brackets: `[Hooks] line`. The doc reader's rule in `32z9s-r99.js` was wrong and is fixed there.
- **Shoot screen**: one section at a time (Fun content | Customer questions | Ads | … | B-roll | Interview | Ideas | Reminders), and ‹ › or the arrow keys for the next video. The phone has the same sections.
- **Phone, Just recorded**: Walkthrough, Question, Moment / story, Other, and one text box (first line = title, the rest = note). "Needs a look before editing" is gone.
- **Random sounds**: the tests (headless Chrome on his Mac). The test browser now runs with `--mute-audio`.
- **Make**: the "Shoot doc + Clips" card is gone; one line shows only while Op analyzes, or if something went wrong.
- **Pexels key** gone. Pexels, Pixabay and Mixkit don't let apps search or download for you, so Assets → Free stock opens the search in Chrome, and Op may use those downloads (told by file name, `st:mine`). He still searches Openverse and Wikimedia himself.
- **Posting**: Post → Test posting: a 2 second clip is uploaded, saved as a draft (`isDraft`, never publishes) and deleted.
- **Quick note** keeps the last tag (`profile.qjTag`).
- **Locked in past the set time**: nothing happens (no popup, sound, notification or "Still locked in").
- **SYSTEM strip** (top): bigger, stays 4.6 s, waits its turn, and shows for everything that pays XP, not only tasks.
- **Client's folder** instead of "kit": B-roll, Assets, Logo, Finished. Done copies the video into Finished; Op looks at the last finished ones to keep the look. `Graphics` still exists inside the folder.
- **Review**: the video and a chat. What he says goes into the Algorithm by itself (with Undo), more than one lesson at a time. Op can link, unlink, remember and forget (`r106Acts`; memory in `r94S().r106Mem`, shown on the Algorithm tab). Teach saves by itself too.
- **Settings → Your data → AI edits**: space used, Clear for older versions (to the Trash; the latest always stays) and for the cache (Op's notes on clips stay).

Code: `32z9z-r106.js`; `cl:finish`, `cl:find`, `st:mine`, `ed:storage`, `ed:storageClear`, `zn:test` in `mac/main.js`.

Tested: r106-test (29), and no new failures against 4.35.0 in r83, r88–r101, r104, r105 (tests for changed screens were updated). The folder, storage, find and draft code ran for real in a scratch folder.
**Not verified:** Test posting against the real Zernio account (only its steps, with a stand-in), a full edit by Op, a real iPhone, Wikimedia video (still refuses searches). mac-app-test (needs Node).
**Still open:** Op controlling the whole computer (Andre to decide); Op's voice on the phone is still the iPhone's own.
