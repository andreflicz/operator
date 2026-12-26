# Round 148 (4.80.0): the + ball no longer covers buttons on Content

Found by running an automatic layout check (cut-off text, wrapped buttons, covered buttons) over every Content tab with a
read-only copy of his real data.

- The floating + ball sat over the bottom-right corner of Content pages: the end of "Make this video" in Studio → Make,
  Assets' Open, a rule's × in Algorithm. On Content it is smaller and sits in the page margin, where nothing is under
  it. Opening it brings it back to full size; on every other page it is where it was.
- The same check found nothing cut off or covered on Scripts, Shoot, Footage, Library, Workers and Post.

## Tests
`r148` 3 checks. The r144–r148 tests no longer read the evening "day recap" pop-up as the message they are checking.
