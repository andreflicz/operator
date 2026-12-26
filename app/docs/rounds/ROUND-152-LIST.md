# Round 152 (4.83.0): the phone's turn

Same night as Round 151. His words: "Then, you can update the phone and it's UI, then you can go over the entire app
and see what you can do to improve it."

## What changed
1. **Phone, Workers → Team:** Op is on the list with the other workers, with Turn on / Turn off. It switches Op on the Mac.
2. **Phone, Workers → For you:** Op's card (give him a task, answer his questions) sits right under "Waiting on you"
   (it was at the very bottom, under the report).
3. **Mac, Workers → Op → Tasks:** three things he can do, one tap fills the box. They step away once he has a task.
4. **Mac:** a task handed to Op is one he walks away from. Away from the app, a Mac notification says when Op finished,
   stopped, or needs an OK. While he is looking at the app only the small toast shows, as before.
5. **The ball on lists** (Post): when it tucks into the page margin it now sits higher (72 from the bottom, was 28), so it
   never gets near the Mac's own corner. His words: "its too much in the corner interfering with mac's note thing".

## Files
- `src/js/32z9zzv-r152.js` (new), `src/styles.css` (ROUND 152 block), `mac/phone.html` (Round 151 block: Op on the team
  list, his card's place, the switch), `mac/package.json` + `package-lock.json` (4.83.0).
- `scripts/e2e/r152-test.js`: 5 checks (Mac + phone).

## Could not be checked here
- A real task by Op on the Mac (Claude Code is a stand-in in tests) and the Mac notification itself on his Mac.
- The phone page on a real iPhone.
