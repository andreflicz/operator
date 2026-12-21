# Round 110 (4.40.0)

1. **"The editor isn't loaded" (no AI edits at all).** The page's code runs inside one closure, so the Mac
   (`executeJavaScript('r109Tool(...)')`) never saw `r109Tool`: every op-ed call failed. Now `window.r109Tool`.
   The phone teleprompter's `r99TeleText` had the same bug: now `window.r99TeleText`. Checked in real Electron.
   The tests missed it because `__op.ev` runs inside the closure; r110 checks from outside it.
2. **Studio tabs: Op + the active videos.** No Op / New video / Videos groups. A finished video shows while it's open.
   Op doesn't open threads by himself (new_thread tool gone); old threads still show under Op.
3. **Make on the right makes the video.** A "What's the video?" box (+ 📎 Shoot doc) is back on Make. On Make the
   chat is Op. "Make this video" opens the new video's tab and its chat (Ask first questions land there). If the
   box is empty, what was said in that video's chat is the brief.
4. Make no longer stays on "Looking through your folders" after the folders load.

Tests: r110 7/7. Regressions: r83 20/0, r88 16/0, r89 7/0, r90 4/7 (base), r91 12/0, r92 16/1 (base 15/2), r93 13/0,
r94 14/8 (base), r95 12/2 (base), r96 8/0, r97 16/0, r98 17/0, r99 15/0, r100 10/0, r101 11/0, r104 17/0, r105 22/0,
r106 29/0, r107 16/0, r108 23/0, r109 10/0. Updated for the new tabs: r94, r95, r100, r108.

## 4.41.0 (same round, after the first real test: "Why I'm on site every day")
5. **v1 never reached Review, v2 started by itself.** Remakes was 1 (the default), so the app sent "Make it better"
   right after v1. Now in Ask first nothing is remade automatically: every version stops in Review. Remakes only
   shows (and only works) in Automatic. Videos already queued in Ask first have it cleared.
6. **No B-roll.** The new session prompt (r109Sys) only described the basic cut list, so Op put B-roll as extra cuts
   (it got tacked on after the talking) and then left it for Premiere. The session now gets everything the renderer
   does (from R95_TOOLS render + r95AgentSys from the assets section on): "broll" laid over the voice, graphics,
   zooms/push/punch, grade, the client's folder, finished videos, what Op remembers.
7. **Settings → Op → Video editor:** Opus 5.5 (default) or Sonnet 5.5 for the edit sessions. The help line says the
   footage watching uses Sonnet 5.5.

Tests: r110 10/10; regressions unchanged from the list above.
