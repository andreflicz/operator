# Round 142 (4.74.0): his notes of Dec 25, 5:32–5:36 PM

| His note | What was done |
|---|---|
| "we just have to have a button for clips that are good but maybe just not a good position" | Per shot: **Good, wrong spot**. The clip is saved as Good in Clip notes, and the editor is told to move it to where it fits (or keep it for another video), not to treat it as a bad clip. On the phone too. |
| "add dates for the post section. this has to be a little more organized somehow" | Ready to post is grouped by client (a heading with the count). Inside a client: the ones with a planned day first, in date order, then the newest made. Every row shows "made Dec 21" and a date box: the planned day and time (green), "Dec 23 · late" (red) or "No date" (click it to set one). With one client picked the headings go away. |
| "for algorithm, have client specific notes/rules" | Algorithm → **Clients** tab (Always · Niches · Clients · Lessons): every client listed, their rules shown, a box to add a rule or note right there. The Notes box and the phone can file a note under one client too. A client's rules now also go to the Script writer and the Copywriter (the editor already had them). They no longer hide at the bottom of Niches. |
| "when it says 'link their videos' we should just have instagram to look at their posts and the ones they like the most" | The client's page has **Their Instagram** next to Their videos: type their @ (or it comes from the Meta link), Read, and their posts are listed (Most liked · Newest · They like). A star marks the ones they like most. The Analyst is told which those are and to weigh their taste; a new star makes him look again. |

## Notes
- I could not find a button that literally says "link their videos"; I took it to be the "Their videos" tile on the client's page (Scripts → client). That tile is unchanged; Instagram sits beside it.
- Reading a profile uses the Meta key when the client is linked there, otherwise Social's Apify reader (as in Round 139).

## Tests
`r142` 12 checks. Updated for intended changes: r126, r134, r139, r140. Regressions (25 suites) clean after those updates.

## Not verified on the real app
- A real profile read for a client (needs the Meta key or Apify set up in Social), so the post list was only seen with stand-in posts.
