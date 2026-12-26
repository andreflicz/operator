# Round 144 (4.76.0): Drive from Post, and the phone reworked

His words: "can you make it easy to access the bots from our phone / change up the UI for the phone so everything new is
included (that needs to be), I also want to make posting the videos straight to gdrive easy from post" and "all the
scrolling is annoying on the phone content section. can we clean that up and make what's in review actually be review stuff?"

## Mac: Post → Drive
- Every Ready row has a **Drive** button (date · Drive · Posted · Post · ⋯). One press copies the video and its caption into
  the client's Google Drive folder (a folder per month, never overwriting).
- The first time for a client it shows the folder it found and asks: "Use it" or "Pick another". After that, no question.
- The row turns to **In Drive**; pressing that copies the Drive link. A client who posts themselves is marked delivered
  and leaves Ready; for the others the video stays in Ready (we still post it).
- "All N to Drive" on a client's heading (asks once).

## Phone
- **Workers tile** on the home screen beside Content, saying what waits on him. The Workers screen has four parts:
  For you (videos to review, posts ready, scripts to pick, posts to approve through Meta, an update to install: each one
  a tap away), Team (Analyst, Script writer, Editor, Copywriter, Builder with their switches, and Done lately),
  Reports (Daily report, What's working), Notes (notes for the Algorithm, moved here from Review).
- **Content → Scripts**: the client's scripts (tap one to read its lines and shots) and Make scripts.
- **Review** shows one video at a time, picked from a strip of names. The box and Send / Done sit right under the video;
  only Op's last message shows (tap to open it; his question cards always show in full). Nothing else lives in Review.
- **Queue** is the queue and the Editor switch only, in short rows: × takes a waiting one out (second tap confirms),
  Stop on the one being made.
- **Post** rows are short: play, title, made date, planned day, the caption in two lines (tap to open), then
  Caption · Drive · Posted · Post. Drive works for every client once their folder is set on the Mac (the phone never
  guesses a folder). Posted shows the newest four with "All N".
- Measured on a 390 × 844 screen with stand-in videos: Review went from about 4,650 px tall to under 1,000, Queue from
  about 1,530 to one screen, Post from about 2,100 to under 1,000.

## Tests
`r144` 14 checks (Mac Post + the real phone page). Updated for the moved phone pieces: r104, r112, r120, r138, r140, r141,
r143. The comparison script cannot see phone-page changes (both builds read the same phone file), so every suite that
loads the phone page was run by hand: r90, r92, r94 and r99 fail the same way on the phone page from before these rounds
(old, outdated checks).

## Not verified on the real app
- A real copy into Google Drive (never test-uploaded to his Drive: stand-in only).
- The phone page on a real iPhone.
