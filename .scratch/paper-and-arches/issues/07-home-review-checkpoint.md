Type: task
Labels: needs-human
Status: done
Spec: [Paper & Arches](../spec.md)

## What to build

A hard stop for the author to review the finished home page before the design spreads to `/blog` and the article page.

Run the suite to make fresh screenshots of the home page in day and night, at desktop and mobile sizes, and share them with the author. Collect feedback and decide the open questions from the spec:

- final palette values
- whether the arch goes above or below the name on mobile

Turn anything that needs changing into follow-up fixes, or new tickets if they're big.

## Acceptance criteria

- [x] Fresh home page screenshots exist for both themes × desktop and mobile
- [x] The author has reviewed them and given explicit approval (or a list of changes, which are then done)
- [x] The mobile arch position and final palette values are decided and written in this ticket
- [x] Tickets 08 and 09 don't start until this is approved

## Blocked by

- [03 — Sticky navbar](03-sticky-navbar.md)
- [05 — Home featured post and rows](05-home-featured-post-and-rows.md)
- [06 — Footer variants](06-footer-variants.md)

## Answer

Reviewed 2026-12-18 using the suite's screenshots (`tests/screenshots/<viewport>/home-<theme>.png`, desktop 1280×800 and Pixel 7). The author **approved** the home page along with the four suggested fixes below. 08 and 09 are unblocked.

### Decisions

- **Mobile arch position**: the spec's question no longer applies. Since the ticket 04 revision, the hero is a full-width sky with no arch. The only stacking left is the **featured post: its arch sits above the title** on mobile, and that stays.
- **Final palette** (`src/styles/global.css`, from the top of the sky down to the sun):

  | | `--g-deep` | `--g1` | `--g2` | `--g3` | `--g4` | `--g5` |
  |---|---|---|---|---|---|---|
  | Day (dawn) | `#1e2266` | `#54398f` | `#b2548a` | `#ef8a68` | `#f8b77a` | `#ffe08a` |
  | Night (dusk) | `#0e1138` | `#2c1d55` | `#6a2a5e` | `#b8414c` | `#e0603f` | `#ff9a4a` |

  The only change from before the review is night `--g-deep` (`#07081f` → `#0e1138`).

### Fixes made at review

- **Night sky**: the top third of the night hero was almost flat black. `--g-deep` is now a deep navy, so the sky has depth from the top down. Cream text still passes AA (`contrast.spec.ts`).
- **Mobile row descriptions** wrap in full instead of being cut to one line with an ellipsis. Desktop keeps the one-line table-of-contents look. Rows are one component (`PostEntry`), so this also reaches `/blog` on phones. Story 29's "one-line description" now applies from tablet width up (noted in the spec).
- **Mobile row dates** are short (`14 sep 2026`), so date and reading time fit on one line. Desktop and the featured post keep the long date.
- **Mobile featured arch** is 12rem wide (about 240px tall, down from 360px), so the post title shows up sooner.
- **Tests** (`latest-posts.spec.ts`, "on a phone"): row descriptions aren't cut off, each post's meta fits on one line, and the featured arch is no taller than 30% of the screen.
