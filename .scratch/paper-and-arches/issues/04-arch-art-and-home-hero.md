Type: task
Labels: ready-for-agent
Status: ready
Spec: [Paper & Arches](../spec.md)

## What to build

The site's signature shape, the **arch**, and the new home hero that shows it off.

**The arch**: a plain Astro component (no client JS) that draws the grainy gradient clipped to an arch, with a half-circle top and a flat bottom, taller than wide by default. Grain only exists inside arches, at one fixed opacity. It reuses the existing grain + gradient recipe; the old gradient component is adapted or folded into it. It is decorative, so it's hidden from screen readers.

It takes in:
- an optional **seed**. With no seed it draws the fixed "signature" art used in the hero. Per-post seeds come in ticket 05, but design for them now.
- a **size/variant**: hero, featured, row, article header or footer.
- an optional **view transition name** (used in ticket 10).

It must handle its own sizes/variants internally rather than relying on classes passed in from a parent. This avoids the Astro scoped-styles bug from `site-foundation`.

The art uses the palette's CSS variables, not fixed colours, so it switches correctly between day and night.

**The home hero**: an uneven split. About 60% holds the author's name in very large Trocchi (fluid size), a short mono role line (role · location · current work) and the bio in Lora. About 40% holds a large signature arch. On mobile they stack readably.

Add the role line to the central site config as a placeholder, next to name, handle, bio and links.

## Acceptance criteria

- [ ] The home hero shows the name, the mono role line, the bio and a large arch, side by side on desktop and stacked on mobile
- [ ] The arch has a round top and flat bottom, with grain visible inside it and none on the paper around it
- [ ] The arch's colours change between day and night
- [ ] The arch is hidden from assistive tech
- [ ] The role line comes from the central site config
- [ ] The arch ships no client-side JS
- [ ] Test: the hero shows the site name, the bio and an arch
- [ ] No sideways scrolling on mobile

## Blocked by

- [02 — Warm paper base](02-warm-paper-base.md)
