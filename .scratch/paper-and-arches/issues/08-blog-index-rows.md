Type: task
Labels: ready-for-agent
Status: ready
Spec: [Paper & Arches](../spec.md)

## What to build

Turn `/blog` into a magazine-style table of contents. Every published post is a row, newest first. Rows look and behave the same as the home page rows: small per-post arch, Trocchi title, one-line description, date and reading time in mono, thin ink dividers, and the same hover and focus states. The page ends with the strip footer.

## Acceptance criteria

- [ ] `/blog` lists every published post as a row, newest first
- [ ] Each row's arch matches that post's art on the home page
- [ ] Rows share their look and hover/focus behaviour with the home page rows (one shared piece, not a copy)
- [ ] Test: every published post is listed, in date order, with no drafts
- [ ] Test: the same post's art matches on home and `/blog`
- [ ] Looks right with 1 post and with many; no sideways scrolling on mobile

## Blocked by

- [07 — Home review checkpoint](07-home-review-checkpoint.md)
