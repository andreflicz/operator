# Andre's editing rules (from his notes on every edit, Dec 15–20, 2026). Never broken unless he says so for one video.

## Talking videos
- Never clip a word, never leave dead air, and never keep a sliver of another word: every cut sits in a real pause
  (`opfx edges` shows RUN-IN / RUN-OUT; README "Clean cuts"). When words run together, borrow the word from a clean
  spot or cut a word earlier/later. Cut on the real voice level, not transcript times; keep ~0.1 s after the last word. Trim pauses over ~0.3 s. Fix held words and stutters ("on day oooone", "I narrow it,
  I narrowed it") with a cut or a cleaner take — check every take with `opfx hear … stutter`.
- Listen through every take of every line: he messes up, Andre says "say that again", the later take is usually right.
  The hook above all: find the best take of it.
- Captions = exactly what he says (re-hear the finished video and compare; auto transcripts mishear). Andre's look:
  Helvetica bold italic, white, the spoken word yellow, key words coloured, 2–4 words a page, at chest height. Hype
  videos: small and cinematic, not big and bold.
  That is his default, not a law (his words, Dec 25: "We are using the same captions for everything and I don't like
  that, it needs to be customizable"): when the brief names a caption look or a place for the text, that wins, and the
  look should not be the same on every video of a client.
- No gaps between captions/graphics: a frame or two of nothing between back-to-back text looks like a glitch. Hold each
  until the exact frame the next starts. Empty screen only for a clear, intentional pause or a real in/out animation.
- Text needs reading time: a caption or line on screen ≥ ~2 s in text-driven ads; never 0.5 s.
- Andre's own off-camera voice: only in skits / Q&A / this-or-that / game formats, never on scripted or ad videos (open
  those on a strong visual hook). When it's there, it gets its own look: the white speech bubble, never the caption style.
- Key text and graphics between y 220 and 1650 of 1920. Never over the face, never over the product being talked about.
  A picture card on screen over ~1.5 s shrinks out of the way. Name tags stay attached to people during zooms.

## Movement
- Every cut changes something: size, angle or B-roll. Plain punch-ins inside a thought; whips/zooms with blur only at
  topic changes. Blur must look smooth, never ghost copies.
- Don't overdo it: never two moves within 1–2 s; never the same move for a scene change and then a zoom; at most 2–3 blur
  whips per 30 s, ~7+ s apart. Mix in hard cuts, soft dissolves, a clean wipe. Mostly no blur transition into work
  footage. Graphics pop in instead of sliding while the camera moves.
- No slow push-in on every clip and no small zoom-in-then-back between short clips: it looks jumpy. Steady framing.
- Endings stay calm: in the last third, plain cuts and one steady framing per point. Last shot holds ~0.5 s so the call
  to action and logo can be read.
- Skits / Q&A: hardly any transform, plain cuts, usually no music, his off-camera calls audible.

- Graphics land on the spoken word; a verdict or stamp is gone before the next topic starts.
- Animated info graphics (green-screen style: a list that fills in, a number, a key-word stamp, a badge), timed to his
  words, popping in with a light SFX: he likes them where they add something. Not one on every line, and no stickers
  that act out his words. When he names /greenscreen-overlays, run that skill.

## The hook
- The first 1–2 seconds are a strong visual moment that fits the line (him in the bathroom, the finished kitchen, a
  reveal), never a plain drive or walk, never his back to camera. Never reuse a hook shot that another video of this
  client already uses (`"$OP_ED" others`). Compare at least 8 candidates before choosing (README "The hook").
- A shot he turned down never comes back in that video (`$OP_WORK/shots.md`).

## B-roll
- B-roll runs OVER the voice and shows exactly what is being said. Never a silent montage in the middle.
- Crisp footage, always (Dec 22: "there's steady footage of mostly everything… be versatile… make sure you are getting
  crisp footage"). Be versatile about how: find the steady part and use only that bit (`opfx best CLIP`), slow a short
  bit down (speed=.5, only on 50/60 fps footage: `opfx probe`), steady it (stab=1 light, stab=2 strong for walking /
  handheld), or pick another shot. Then look at it in the render: if it wobbles, bends, jitters or is soft, it's out.
  Never "camera being put away" shots. Slight handheld is fine for hype.
- Steady first (Dec 25: "every take usually has at least 1-2 seconds of stabilized footage, you just have to find the
  footage that is least shaky, then apply warp stabilizer, and sometimes that footage is only like 1-2 seconds"):
  compare every take with `opfx pick`, use the steadiest 1 to 2 s, stabilize lightly. A bit shaky → a steadier part of
  the same clip, or no stabilizer if it warps. Very shaky → that part is never used.
- Every clip has a point (Dec 25: "the owner or a worker is in it, the logo, they're doing a job or working… most of the
  clip has to reflect that. We can't use clips that are good for only a second and the other 2-3 doesn't show anything
  relevant"): cut the shot to the part that shows it, or leave it out.
- The music leads (Dec 25: "good clips but then they're too long / audio isn't matching up or the beats just aren't
  hitting"): every cut lands on a beat, and a shot ends when it stops giving something new, never held to fill time.
- He films a lot: search every shoot of this client before settling, and go looking again when a shot isn't good enough
  (`"$OP_ED" footage`, <client>/All B-roll is sorted by what it shows). Stock is fine only when nothing good exists.
- Never B-roll that makes the client's work look bad. No other people's licence plates or phone numbers; blur anything
  unflattering. People who didn't want to be filmed: brief.
- Don't repeat: not many shots of the same subject, not two shots from one clip unless it's a cool quick-cut moment.
  Shorter is fine. Shots follow a logical order (arrive → work grouped by trade → owner → result).
- Fewer stickers that act out his words (a sponge for "clean it"): the title, number labels, captions and one good effect.

## Hype / music videos
- Cut on every beat, including the opening. Real work shots in story order (what the crew did). Macro and slow-mo welcome.
- Open with branding + location, then arrival, then the work grouped by trade, then the people.

## Ads / explainers
- Open on a relatable problem, not on the graphic. Every on-screen line is shown by the footage under it. Money amounts
  reflect the real job. SFX on money lines and stamps. Keep it simple; cut every 2 beats in text-driven ads.

## Sound
- Clean the room echo on every talking clip (`opfx vox`). Off-camera questions get lifted and the music ducks under them.
- Music: scripted / brand / ad talking videos get a low, upbeat but not chill track under the voice (about −30 LUFS,
  starting where the song hits). Conversational videos: chill and low, or none. A busy track distracts. When unsure,
  deliver with music and a no-music copy (`also_dry=True`). What he said most recently about music wins.
- Logo / van / sign shots are B-roll under his words, never a silent end card.

## Delivering
- After every delivery: 1–2 short questions about what to change next.
- An updated XML for a video he already imported: only the new sequence, same clip names and paths, the version in the
  sequence name. Every XML comes with its .srt.
- Shorter is better than padded. Keep what he liked; change only what he asked (plus clear mistakes).
- Adding lines he didn't script ("add more meat"): only lines that make the script's point stronger, in the script's
  order. A side story (the wall he had to tear down) doesn't fit a "why I'm on site" script. Say which lines you added.
- Premiere XML: raw camera files, punch-ins as Scale/Position, one audio track per source, captions as .srt beside it,
  never caption pictures; say that the grade/LUT, blur moves and stabilising don't travel in XML.
- Never overwrite a version: every version is a new folder. One version per request unless he asks for several (then
  deliver each one).
- Protect the Mac: one render at a time, at most 2 parts.

## Dec 25: more from his notes
- **Pictures follow the words.** "A lot of times, the clips should go with the audio and what's being said. If they're
  talking about working / grinding, then express that in the video." The B-roll over a line shows what the line says.
- **Stay creative.** "Make sure there's nothing in the algorithm that forces us to not be creative / make the same type
  of video every time." No rule in this file fixes one format, opening, pace, song feel or caption look. Vary them.
- **Use the footage.** "A counter for how many times we've used a specific clip so we aren't overusing it. We have a lot
  of footage, so let's try to find the good clips all once before we start spamming clips." The brief lists the clips
  used in two or more videos: rest those. A clip that was already in another video is the last choice.
- **Bad colors.** A shot he marks for exposure or colors gets its exposure and white balance fixed to match its
  neighbours, or is replaced. A clip he marked that way is graded with care or avoided next time.
