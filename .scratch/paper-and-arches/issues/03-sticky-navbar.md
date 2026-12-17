Type: task
Labels: ready-for-agent
Status: ready
Spec: [Paper & Arches](../spec.md)

## What to build

A navbar that stays stuck to the top of every page, so a reader deep in a long article can get back to the blog or switch theme without scrolling up.

It has a solid paper background (no blur) and a thin ink line underneath, so content scrolling behind it never interferes. Layout: the handle on the left in Trocchi, a "Blog" link in the mono label style next to it, and the theme toggle on the right. Everything lines up with the shared content width instead of being spread out.

Jumping to an anchor must never leave a heading hidden under the bar.

## Acceptance criteria

- [x] The navbar stays visible at the top after scrolling down a long page
- [x] Solid paper background and a thin ink bottom line, in both themes
- [x] Handle on the left, mono "Blog" link, toggle on the right, all aligned to the content edges on desktop and mobile
- [x] Test: after scrolling, the navbar is still in view at the top
- [x] Test: going to an article heading's anchor leaves that heading fully visible below the navbar
- [x] No sideways scrolling on mobile

## Blocked by

- [02 — Warm paper base](02-warm-paper-base.md)

## Answer

- **Sticky**: `Header.astro` goes from `position: fixed` to `position: sticky; top: 0`, with a fixed height from a new `--header-height` token (4.5rem, ink line included). The old `--header-offset` and the `padding-top` on `<main>` are gone. The bar takes up its own space in the page flow, and the home hero still slides up behind it (`margin-top: -header-height` plus matching `padding-top`).
- **Anchors**: `html { scroll-padding-top: calc(var(--header-height) + 1.5rem) }`. That's the bar's height plus a little breathing room, so a heading lands just under the bar instead of touching it.
- **Layout**: the handle and "Blog" are grouped on the left, the toggle sits on the right, and everything lines up with `.content-width`. The left group doesn't wrap, so text can't spill below the fixed-height bar.
- **Sample content**: `hola-mundo.mdx` (the `SAMPLE_ARTICLE`) gets three more `h2` sections, so the article is long enough to scroll and to jump to a heading in the middle.
- **Tests**: `navbar.spec.ts` checks that the bar stays at the top after scrolling on home and the article (`/blog` is too short to scroll with three posts), and that it's solid paper with a thin line in both themes. It also checks alignment against the article title on desktop and mobile, and that jumping to a heading anchor leaves the heading fully below the bar and close to it. The anchor test failed before `scroll-padding-top` was added, so it does catch the bug. `navbar` is now a shared fixture in `tests/site.ts`.
- **Follow-up: see-through over the home sky** (asked after the first pass): on home, while the page is at the very top, the navbar has no paper and no ink line, and its ink switches to the sky's cream (`--on-sky`), which the toggle and the focus ring pick up too. Once you scroll, it fades back to solid paper (200ms, off under reduced motion). Wiring: `Layout`/`Header` get an `overSky` prop, and a small inline script right after the header sets `data-at-top` before the first paint. Without JS the bar stays solid. `contrast.spec.ts` now measures text in a see-through layer against whatever is painted beneath it (checked: ink on the sky fails at 1.28:1).
