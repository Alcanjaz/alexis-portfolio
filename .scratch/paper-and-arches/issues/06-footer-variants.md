Type: task
Labels: ready-for-agent
Status: ready
Spec: [Paper & Arches](../spec.md)

## What to build

One footer component with two variants. The layout or page chooses which one to show.

- **Sign-off** (home page only): a big closing footer with a Trocchi line like "Write to me", the email, social links in mono, and a large arch cropped by the page edge. The visitor knows how to get in touch and the page feels finished.
- **Strip** (everywhere else): one thin line with © year · email · GitHub in mono, so it doesn't compete with what the reader just read. On articles, leave room for a newsletter block later (don't build it).

All links and copy come from the central site config.

## Acceptance criteria

- [ ] Home ends with the sign-off footer, including a large arch cropped at the edge
- [ ] `/blog` and articles end with the one-line strip footer
- [ ] Email and social links come from the central site config
- [ ] Test: sign-off footer on home, strip footer on `/blog` and an article
- [ ] No sideways scrolling on mobile (the cropped arch must not cause it)

## Blocked by

- [04 — Arch art and home hero](04-arch-art-and-home-hero.md)
