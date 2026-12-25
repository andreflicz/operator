# Round 134 (4.65.0): each client's documents

He said (Dec 25): "For each client, along with their assets, I want a couple of documents to go with each client so the AI
knows / understands the client, and I want them to analyze the videos too… large Google research files with different topics
so the AI knows the client when scripting / editing for them. This is gonna be central, and should help out with scripts.
Make sure the UI is really good." (His example in Drive: "JJS Construction & Management Deep Market Research", ~48k
characters: who buys, voice of customer, objections, ad angles.)

## What changed
1. **Documents per client** (Content → Scripts → a client, at the top of "What Op knows"): tiles for each document plus
   "Their videos". **Add a document**: a Google Doc (paste the link, or pick it from Google Drive; signs in to Google once
   in a small window), a file (PDF, Word, Pages, text) or pasted text.
2. **Op reads it once** and keeps a study: what it is, topics with the points that matter, the customers' own words, the
   angles it supports, what to avoid. The full text is kept in Operator's own folder (`ClientDocs/<client>/<doc>.txt`),
   never in his folders.
3. **Where it goes**: the study is part of what Op knows about the client everywhere (the client's chat, scripts, the Script
   writer, captions, the editor). For depth Op opens the document itself (tool `client_doc`, by subject); the editor is
   given the files.
4. **Their videos**: Op looks over every finished video of the client (what is said, captions, posted or not) and keeps what
   was covered, the hooks used, what is overused and what is still open. Scripts are written knowing it.
5. **Script it** on any angle sends it to the client's chat as a script request.
6. Open a tile to read the study or the document, rename it, switch "Op uses it" off, read it again, or remove it.
7. Assets lists each client's documents (Open goes to their Scripts page).

8. **The four parts of a client** (from his Journal board "Scripting / Business", which he said is still a work in
   progress): The company · Their customers · The market · Our offer. Each part holds one document: **Add** one, or
   **Research it** (Op searches the web, facts with sources, saved as that part's document; a few minutes) / **Draft it**
   for our offer (from their plan and deliverables in the app, with [to decide] where nothing is known). Any document can
   be moved to a part, and its text can be edited (saving reads it again). The parts lead what Op knows.

## Tests
`r134` 19 checks.

## Not verified on the real app
- **Reading a Google Doc** (the Google sign-in window and download). If Google refuses, the app says to download it as Word
  and add it under File, which uses the same reader as shoot docs.
- A real study from the model (requests checked, answers were stand-ins).
- **Research it** for real (web search runs on the API key; not run here so nothing was spent).
