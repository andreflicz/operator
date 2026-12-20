# Round 105 — Operator 4.35.0

From the chat: what Op edits with. Nothing is set up for Andre: he picks where client folders live and links things himself.

- **Client folders** (Assets → Client folders): pick a place once, every client gets `B-roll`, `Assets`, `Graphics` (an existing folder with their name is reused; a cloud folder is refused). New clients get theirs by themselves. A logo in Assets is found.
- **B-roll from every shoot**: Op searches the client's whole folder, uploaded shoots and older folders added in the kit ("More shoots", with suggestions by name). It saves a note per clip, kept for next time. Finished edits are skipped. Photos become 8 s shots.
- **Fonts**: every font on the Mac plus linked folders. Op sets one per kind of text (`fonts` in the cut list) and keeps it per client. Demo / personal-use fonts are marked and not for client videos.
- **Free stock** (`stock` tool): Pexels (free key, Assets → Free stock), Openverse photos, Wikimedia video. Only CC0 / public domain / CC BY / Pexels. Goes to `B-roll/Downloaded` with a list of sources; credits land in the edit's notes. Only as a substitute, never shown as the client's own work.
- **Own graphics** (`graphic` tool): Op draws SVG, saved as PNG + SVG in the client's `Graphics`, on screen with graphics type `image`. Each version also has a `Graphics` folder (pieces + the transparent clip).
- **Music**: Op picks (default, from the linked library), My song (a downloaded file), a library song (search + play), or none. Also by chat.

Code: `32z9y-r105.js`; `cl:*`, `fn:*`, `st:*` in `mac/main.js`.

Tested: r105-test (22), and no new failures against 4.34.0 in r83, r88–r101, r104. The folder, font, photo, download and render code also ran for real in a scratch folder.
**Not verified:** Pexels with a real key, and Wikimedia video (its search refused every request that day). A full edit by Op with the new tools. mac-app-test (needs Node).
Built with `scripts/mac-build.py`, arm64 only.
