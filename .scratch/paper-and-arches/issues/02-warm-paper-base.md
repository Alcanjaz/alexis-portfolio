Type: task
Labels: ready-for-agent
Status: resolved
Spec: [Paper & Arches](../spec.md)

## What to build

Make the whole site sit on flat, solid, warm paper, and remove every trace of the old "liquid glass" design. Visitors should see calm cream paper with ink text by day and warm charcoal with cream text by night. There should be no blurred panels and no gradient behind the page.

This ticket also sets up the shared building blocks every later ticket uses:

- **Palette**: the day (sunrise) and night (sunset) gradient colours keep their tones but become stronger and deeper, with one extra dark colour for depth. Tune the final values by eye in the browser. They only show up in arches later, so a quick swatch check is enough for now.
- **Ink line**: a thin border/divider colour for each theme.
- **Fonts**: add IBM Plex Mono (regular + medium) through `@fontsource`, as a third font next to Trocchi and Lora. Inline code and code blocks use it.
- **Mono label style**: small uppercase text with wide letter spacing in the secondary colour, for dates, reading time, tags and nav links. Apply it to the existing post meta.
- **Square corners** on everything that isn't art.
- **One shared content width** that page sections line up to.
- **Theme fade**: colours fade smoothly when switching themes.
- **Keyboard focus**: a visible focus ring on links and the toggle.
- **Reduced motion**: with `prefers-reduced-motion: reduce`, no transitions or animations run.

Keep the theme mechanism as it is: `data-theme`, system setting on first visit, choice saved in `localStorage`, and the no-flash script.

## Acceptance criteria

- [x] No glass panels, `backdrop-filter`, panel shadows or fixed full-screen gradient remain anywhere. The fixed-background gradient variant is deleted.
- [x] Every page shows text on flat warm paper in both themes
- [x] All text passes WCAG AA contrast on the paper in both themes
- [x] Dates and reading time render in IBM Plex Mono, uppercase; code renders in Plex Mono
- [x] Fonts are self-hosted (no requests to a font CDN)
- [x] Switching themes fades colours smoothly; with reduced motion it switches instantly
- [x] Tabbing through the page shows a visible focus ring on every link and the toggle
- [x] Test: with `prefers-reduced-motion: reduce`, no element has an active transition or animation
- [x] Test: no sideways scrolling on mobile on home, `/blog` and an article
- [x] Existing tests still pass

## Blocked by

- [01 — Playwright suite and sample posts](01-playwright-suite-and-sample-posts.md)

## Answer

- **Paper**: `global.css` keeps `--surface` / `--text-*` as the paper. `--surface-elevated` and all glass styles are gone, and so are the `fixed-background` and `full-bleed` variants of `GrainGradient` (only `thumbnail` is left until the arch replaces it in 04), along with the 0.25 long-read grain. The header is now solid paper with an ink line. The article header is text on paper; the gradient behind the title is gone.
- **Tokens**: a stronger palette (`--g1…--g5`) plus a dark depth stop `--g-deep`, an ink line `--line`, and `--content-width` / `--gutter` used through the `.content-width` class (header, home sections, `/blog`, article, footer). The palette values are a first pass, to be tuned by eye at the 07 review.
- **Type**: `--font-mono` is IBM Plex Mono 400/500 via `@fontsource`. `.text-label` (mono, uppercase, 0.14em tracking, secondary colour) replaces `.text-eyebrow` on post meta, the nav "Blog" link and footer links. Prose `code`/`pre` use mono with square corners. A sample code block was added to `notas-sobre-astro`.
- **Theme fade**: the toggle sets `data-theme-fading` on `<html>` for 300ms, and colours only transition while it's set (inside `prefers-reduced-motion: no-preference`). With reduced motion, a global rule sets `transition: none; animation: none`.
- `--text-on-gradient` (now unused) was removed, and `.text-display` inherits ink instead of white.
- **Focus**: a global `:focus-visible` ring (2px, primary ink, 3px offset).
- **Viewport**: `initial-scale=1` was added to the viewport meta.
- **Tests**: `paper.spec.ts` (no backdrop-filter / full-screen fixed layer; no sideways scroll on mobile, measured against the device width), `motion.spec.ts` (the toggle fades; under reduced motion no element has a transition/animation and the switch is instant), `fonts.spec.ts` (meta in uppercase Plex Mono, code in Plex Mono, fonts same-origin), `contrast.spec.ts` (WCAG AA for every visible text node against its real background, both themes), `focus.spec.ts` (tabbing shows a ring on every link and the toggle). Each was checked to go red by breaking the behaviour it covers.
- **Outside this ticket**: the header's `space-around` became `space-between`, so it lines up with the shared width. The rest of the navbar work (sticky, scroll-padding) is still 03.
- **Bug found, not fixed**: dates render one day early (e.g. 2026-09-14 → "13 de septiembre"). `pubDate` is parsed as UTC midnight and formatted in local time. This predates the ticket.
