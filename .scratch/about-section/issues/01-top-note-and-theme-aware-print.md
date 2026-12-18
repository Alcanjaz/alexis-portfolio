Type: task
Labels: ready-for-agent
Status: open
Spec: [About section](../spec.md)

## What to build

The "Sobre mí" section on the home page, right after the hero, with **note 1 only**: the top note of the pile. The pile itself comes in the next ticket, so build the section so more notes can be stacked under this one later (one grid cell for the deck, each note an `article`).

A visitor scrolling past the hero sees a ruled sheet, tilted very slightly, with the mono label, "Hola, soy Alexis.", the quote and the bio. A hand-cut print of the author overlaps the sheet's top edge, taped on two corners: three scissor edges and a torn bottom, the hero's sky behind the figure, all of it printed in the theme's two inks with fibres and grain. At night the sheet is navy card stock with cream text and the print is the night version. When the visitor toggles the theme, the print is reprinted grain by grain over 450 ms. With reduced motion it swaps instantly, and page navigation never replays it.

Everything needed is in the spec, under "Placement and content", "The photo asset", "Sheet", "Print: structure", "Print: inks" and "Reprint on theme toggle". The torn-edge generator, ink tables and dissolve constants there came from the prototype; use them as they are. The background-removed photo is already in the repo.

The light-mode quote colour from the prototype fails AA. Use `#9c4879` (same plum, 5.04:1 on the day sheet).

## Acceptance criteria

- [ ] The home page has a region named "Sobre mí" after the hero, shown whether or not the blog is enabled
- [ ] Note 1 is an article named "Hola, soy Alexis." with the label, quote and bio from the spec
- [ ] All the about copy lives in the site config, next to the existing bio
- [ ] Exactly one accessible image, with the alt text from the spec; duplicates, tape and textures are hidden from assistive tech
- [ ] Ruled sheet, tilted −0.4°, faint lines drawn with a background, not markup
- [ ] Print: 3:4, tilted 2.5°, overlapping the sheet's top, cut-and-torn clip shape built with the spec's fixed-seed generator, shadow following the shape, two tape strips on opposite corners
- [ ] Print shows the hero sky behind the figure, each copy (day and night) pinning its own sky palette, both run through their own ink filter
- [ ] Day and night colours of the sheet follow the spec's table, with `#9c4879` for the day quote
- [ ] First paint matches the theme with no flash, with no JavaScript needed for the at-rest state
- [ ] Toggling the theme runs the grain-dissolve reprint (450 ms); a toggle mid-reprint restarts from the new direction; afterwards no inline styles are left on the print
- [ ] No reprint on page navigation, and none with reduced motion (instant swap)
- [ ] Phone: one column, print centred under the text, no sideways scroll
- [ ] New Playwright tests from the spec's "New about-section tests" list pass on desktop and mobile
- [ ] `contrast.spec.ts`, `motion.spec.ts` and `paper.spec.ts` pass with the section in place; home screenshots regenerated for review
- [ ] `pnpm typecheck` and the build pass

## Blocked by

None — can start immediately.
