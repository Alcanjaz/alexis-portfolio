Type: task
Labels: ready-for-agent
Status: ready
Spec: [Paper & Arches](../spec.md)

## What to build

A navbar that stays stuck to the top of every page, so a reader deep in a long article can get back to the blog or switch theme without scrolling up.

It has a solid paper background (no blur) and a thin ink line underneath, so content scrolling behind it never interferes. Layout: the handle on the left in Trocchi, a "Blog" link in the mono label style next to it, and the theme toggle on the right. Everything lines up with the shared content width instead of being spread out.

Jumping to an anchor must never leave a heading hidden under the bar.

## Acceptance criteria

- [ ] The navbar stays visible at the top after scrolling down a long page
- [ ] Solid paper background and a thin ink bottom line, in both themes
- [ ] Handle on the left, mono "Blog" link, toggle on the right, all aligned to the content edges on desktop and mobile
- [ ] Test: after scrolling, the navbar is still in view at the top
- [ ] Test: going to an article heading's anchor leaves that heading fully visible below the navbar
- [ ] No sideways scrolling on mobile

## Blocked by

- [02 — Warm paper base](02-warm-paper-base.md)
