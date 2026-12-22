# Round 116 — 4.47.0: the shoot doc paired with the clips, phone Videos, waiting for the internet, one-click footage

His asks (chat 12/21 + App updates 8:28 PM / 8:30 PM). His answers: pair only (he picks what gets edited); the phone gets
its own Videos tab in Edit ("give me best"); edits wait for the internet and go by themselves.

| Ask | What changed |
|---|---|
| "The app should look at the doc and pair it with the video it goes with automatically. Start doing that for video files already downloaded." | Each shoot with a doc (last 60 days) is paired with its day folder on the drive (the client's folder + "Dec 16"): every talking clip is transcribed (cached; B-roll skipped), and matched to the doc video whose script lines / game prompts / title it says (3-word phrases, a clear winner needed). The clips the words can't settle (unscripted talking, interviews) go to Op in one call with how each starts and ends; it can say "none". Runs by itself 20 s after start and every 30 min (again when more clips come in), and straight after a scan. Shoot tab header: "3 of 4 filmed · Dec 16 · 6 clips · Pair again". |
| "…automatically tell what we have or have not recorded once analyzing the videos" | Every doc video with clips gets ticked as recorded (from when its first take was filmed); each shows "Filmed · 2 takes" / "Not filmed" / "Ticked · not found in the clips" (his own ticks are never undone), plus its clips (click = show in Finder). |
| "on the phone we cant pick a video from the doc and edit it" | Phone Edit → **Videos**: each shoot's doc videos with their status; tap one for its lines and clips, an optional note, and **Edit it** (or Open it / Send a note if it's already being edited). The Mac's Shoot tab has **Edit it** on the video too, and right-click a doc video: Edit it, Show its clips, Mark filmed / not filmed, Pair again. An edit from the doc gets its own clips switched on (+ the day's B-roll), and the brief names them. |
| "the app should also auto-edit once the internet is back on" | Before a video starts and when Claude Code fails on the connection, it shows "Waiting for internet · it carries on by itself" and picks up when it's back (what he'd said goes in again; Stop still works). Edits that stopped on "no internet" in older versions go back in line once it's there. |
| App updates 8:28 / 8:30 PM: messages while the automatic v2 is made, "all added at once" | While Op works, everything he sends is handed to Op at its next step (all together) and it won't deliver until they're in, so they land in the version it's making instead of a version later. The queue line says "Op got your message". Several notes after a version no longer reach Op twice. |
| "revamp the uploading footage… a click of a button and we can upload all the footage from a certain day to our hard drive / client files" | Footage → **Bring footage in**: a plugged-in card is looked at by itself; each day shows its clips, size, whose it is (from that day's shoot / calendar, or pick), and **Bring in** (all of that day into the client's folder, named like the others); **Bring in all** for every day with a client. Then it's scanned and paired with the doc. Nothing on the card is touched. |

main.js: `net:up` (a HEAD to the Anthropic API, 6 s). Phone: `docVids`, `docPair`, `docEdit`.

Checked on his Mac (read-only): the word matching on the real Dec 16 clips pairs This or that, This or that: contractor
life, Rank it, What I say vs what I mean, Three questions, Signs your bathroom, the Ad and the kitchen interview clearly;
the rest go to Op. Not checked live: Op's pass on the real clips, a real card import, a real internet drop.

Tests: `scripts/e2e/r116-test.js` 14/14 (pairing, filmed/not, Shoot tab, right-click, Edit it, phone Videos page, messages
mid-edit, offline wait + revive, card days + Bring in).
