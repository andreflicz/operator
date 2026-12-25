# Round 131 (4.62.0): every client has a brain, a chat and scripts

Asked in the chat on Dec 25: "make scripts in the app, each client gets its own brain/chat, not re-doing videos we have in
the past, understanding the client fully… refine the shoot page, make all parts of the app connected."

## What changed
1. **Content → Scripts** (first tab). Pick a client and see: where their scripts stand (Scripts · To film · Filmed · In Studio
   · Made · Posted), **what Op knows about them** (editable; "Learn from the app" writes it from their plan, shoot docs, videos,
   editing rules and captions), their **scripts**, and **their own chat** with Op.
2. **Scripts are written in the app.** In the client's chat, or "Write 5 new": Op saves them to the list (tool
   `client_scripts`); a title the client already has (script, shoot video or finished video) is refused and Op is told to
   write something different. "Blank" starts one by hand. A draft opens to edit (title, type, length, lines, shots, notes).
3. **Script → Shoot.** "Put it on a shoot day" (an upcoming one, or a new day) turns the draft into a normal Shoot video:
   teleprompter, Recorded, Edit it. The row then follows the video: On the shoot → Filmed → In Studio / To review → Made →
   Posted. The Shoot settings menu has "<Client>'s scripts" and "Add N draft scripts to this shoot".
4. **The brain goes everywhere.** The editor, captions, Autopilot (it leaves scripted ideas for the shoot) and the main Op
   chat (when he names a client) all get what Op knows about that client. Things he says about a client are kept
   (tool `client_remember`) and shown as chips he can remove.
5. The client's page has a **Scripts** button next to Studio.
6. Fix: text Op writes (captions, client notes) keeps its line breaks.
7. A doc read into two shoot days shows each script once; a Studio video started from a script counts for it; client chats
   are kept with the client (not among Studio's Op threads).

## Tests
`r131` 12 checks. Regressions r95–r131 (Shoot, Studio, chat, clients): no new failures; r107 (tab order) updated.

## Not verified on the real app
- Real answers from the model (requests were checked, answers were stand-ins).
