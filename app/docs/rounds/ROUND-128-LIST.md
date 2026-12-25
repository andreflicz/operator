# Round 128 (4.59.0): third pass of the check-over

Last of the three passes he asked for ("do it again twice, and include the entire app"). No notes.

| Found | What changed |
|---|---|
| Post: 26 finished videos, each with the same clapper icon | Every row shows a real frame of the video (made once per version, kept while the app is open; if the drive isn't in, the icon stays and it stops trying after four misses). |
| Op in the Studio chat had no idea where a client stands, so "who am I behind on?" / "what should we make next?" had nothing to go on | The chat is given, per client: the reels line of the plan (9/16 this month, behind), finished this month in Studio, and what's waiting. |
| The other-client footage warning (Round 126) was only on the Mac | The phone's Review card shows it too, with They're fine / Swap them. |
| Footage: a card that didn't fit on the drive had two "Try again" buttons | One. |

Checked and left alone: all 30 screens and tabs render with his data at 1440 and 1100 wide with no errors and nothing
overflowing; Round 127's counting does not touch what he ticked by hand (his clients are at 9/16, 2/10, 4/8, 12/16, 4/8).

Not verified here: thumbnails against the real drive (tested with a stand-in frame); the phone page on a real phone.

Files: `src/js/32z9zw-r128.js`, ROUND 128 CSS block, `mac/phone.html` (footage warning), `scripts/e2e/r128-test.js` (5 checks).
