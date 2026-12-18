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

- [x] Home ends with the sign-off footer, including a large arch cropped at the edge
- [x] `/blog` and articles end with the one-line strip footer
- [x] Email and social links come from the central site config
- [x] Test: sign-off footer on home, strip footer on `/blog` and an article
- [x] No sideways scrolling on mobile (the cropped arch must not cause it)

## Blocked by

- [04 — Arch art and home hero](04-arch-art-and-home-hero.md)

## Answer

- **`Footer.astro`** takes `variant: 'sign-off' | 'strip'`. `Layout` passes it through a `footer` prop that defaults to `strip`, and home sets `footer="sign-off"`.
- **Sign-off**: Trocchi "Escribime", the email in large Lora, social links in mono, and `© year`. A 26rem arch (`min(70vw, 20rem)` on mobile) sits at the bottom right. It is shifted a quarter of its width past the right edge and sunk below the bottom. The footer uses `overflow: clip`, so the hidden part never makes the page wider. Text sits beside the arch from 64rem up and above it below that, never on top of it, so contrast is still measured against paper. `.arch--footer` now fills its wrapper, and the footer decides its size and position.
- **Strip**: one mono line, `© year · email · GitHub`, aligned to the shared content width. The email keeps its case (it reads badly in uppercase). The newsletter isn't built. The line doesn't depend on anything above it, so a block can go there later.
- **Config**: `CONTACT = { email, signOff }` is new. `SOCIAL_LINKS` now only holds social links (the Email entry moved to `CONTACT`).
- **Also**: `body` is at least one screen tall, so on short pages (like `/blog` on desktop) the strip sits at the bottom instead of halfway up.
- **Tests** (`tests/footer.spec.ts`): home has the sign-off (closing line, email and links from config), a large arch cropped by the edge with no horizontal scroll, and the footer is the last thing on the page. `/blog` and an article have the strip (one line, no heading, no arch), lined up with the navbar and at the bottom of the page.

## Revision — one strip everywhere (after review)

Seeing the two footers side by side, the user chose **one strip footer on every page, home included**: no sign-off, no footer arch. `Footer.astro` has no variants anymore, and `Layout` takes no `footer` prop. `CONTACT` only holds the email, and the `footer` arch variant was removed. `tests/footer.spec.ts` now checks the same strip on home, `/blog` and an article: © year, email and links from config on one line, no heading and no arch, lined up with the navbar and at the bottom of the page. The sign-off and cropped-arch criteria above no longer apply.
