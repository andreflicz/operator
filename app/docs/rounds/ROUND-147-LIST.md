# Round 147 (4.79.0): Studio's Review, found with his real videos on screen

Still on "keep updating the app and finding things to improve". Studio → Review was looked at with a read-only copy of
his 7 videos in review.

- **Done was hidden.** It sat at the bottom right of the card: under the floating Op button on a tall window, below the
  fold on a short one. It is the last thing in the card's header now (title · time · Ad · Done), always on screen.
  The bottom row keeps Files.
- **The buttons under the video** (Mark this moment · Clip by clip · Clip notes · Folder · Script · Shots) wrapped to two
  lines unevenly. Each stays on one line; on a narrow window the row wraps as whole buttons.
- **The Content tabs** squeezed "Algorithm 28" until its count was cut off when Make · Queue · Review shares the row.
  The tabs sit closer there, and on a narrow window the switch drops to its own line instead of cutting text.
- **Workers → Daily report** showed "- " and "**" symbols. Lists are bullets and bold is bold (the phone got this in 146).

## Tests
`r147` 4 checks. r120 follows Done's new place. Regression comparison over 30 Studio / Post / Workers suites: clean.
