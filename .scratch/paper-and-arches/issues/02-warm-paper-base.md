Type: task
Labels: ready-for-agent
Status: ready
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

- [ ] No glass panels, `backdrop-filter`, panel shadows or fixed full-screen gradient remain anywhere. The fixed-background gradient variant is deleted.
- [ ] Every page shows text on flat warm paper in both themes
- [ ] All text passes WCAG AA contrast on the paper in both themes
- [ ] Dates and reading time render in IBM Plex Mono, uppercase; code renders in Plex Mono
- [ ] Fonts are self-hosted (no requests to a font CDN)
- [ ] Switching themes fades colours smoothly; with reduced motion it switches instantly
- [ ] Tabbing through the page shows a visible focus ring on every link and the toggle
- [ ] Test: with `prefers-reduced-motion: reduce`, no element has an active transition or animation
- [ ] Test: no sideways scrolling on mobile on home, `/blog` and an article
- [ ] Existing tests still pass

## Blocked by

- [01 — Playwright suite and sample posts](01-playwright-suite-and-sample-posts.md)
