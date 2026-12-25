# Round 130 (4.61.0): Post is a mirror of posting in Business Manager

Asked in the chat on Dec 25. His answers: "Get it ready, I post in Business Manager"; Drive "when I press Post, with a switch
per client".

## What changed
1. **Composer.** Post on a finished video opens a window laid out like Business Manager's: Post to (client, Instagram /
   Facebook / TikTok, "I post it" or "Their team posts it"), Media, Caption (count and hashtags), When (Now / Schedule with
   date and time), Google Drive, the client's Business Manager link (pasted once), and a phone preview that plays the video
   with the caption. **Post in Business Manager** copies the caption, shows the file in Finder and opens that client's
   Business Manager; then **Posted** (or **Scheduled for …**). The old Zernio sheet still opens for a post with no video.
2. **Captions.** The caption writes itself when the composer opens (from what is said in the video, its brief, the editor's
   notes, the client's last captions and their caption style). "Write it again" makes another; what he types is never
   replaced. A line per client says how their captions should sound; the editor is told it and writes a caption with every
   new version.
3. **Google Drive.** A switch per client, remembered. The folder is found by the client's name in Drive for desktop
   ("… Files/Videos"), "Change" picks another. With it on, Post also copies the video into this month's folder with the
   caption as a text file. "Their team posts it" = one button puts it in Drive and it counts as posted.
4. **Post page.** The client filter is remembered. Rows get **Posted** (for old videos); with a client picked, **Mark all N
   posted**. New sections: "Scheduled in Business Manager" and "Posted" (newest 8, Show all, "Not posted" undoes). The old
   "Sent to Drive" list and the empty "Scheduled" box are gone.
5. **Phone.** Ready videos show their caption with Copy caption and Posted.

## Tests
`r130` 18 checks. Regressions on the Post suites (r93, r106, r115, r118, r124, r125, r128, r129): no new failures; r115's
row-button check updated (intended change). r94 and r98 stop the same way as before this round.

## Not verified on the real app
- Nothing was uploaded to his Drive (by his rule); Drive was tested with a stand-in.
- Opening Business Manager and the Finder reveal (need the real app).
- A real caption from the model (the request was checked, the answer was a stand-in).
