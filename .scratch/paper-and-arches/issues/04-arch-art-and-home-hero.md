Type: task
Labels: ready-for-agent
Status: resolved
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

- [x] The home hero shows the name, the mono role line, the bio and a large arch, side by side on desktop and stacked on mobile
- [x] The arch has a round top and flat bottom, with grain visible inside it and none on the paper around it
- [x] The arch's colours change between day and night
- [x] The arch is hidden from assistive tech
- [x] The role line comes from the central site config
- [x] The arch ships no client-side JS
- [x] Test: the hero shows the site name, the bio and an arch
- [x] No sideways scrolling on mobile

## Blocked by

- [02 — Warm paper base](02-warm-paper-base.md)

## Answer

- **Arch**: `src/components/Arch.astro` replaces `GrainGradient` (deleted). Plain Astro, no `<script>`. Props: `seed?`, `variant` (`hero | featured | row | article | footer`), `transitionName?` (inline `view-transition-name`). Each variant's size and aspect ratio lives inside the component (no `class` prop), which avoids the scoped-styles gotcha. Shape: `border-radius: 9999px 9999px 0 0`, which collapses to a half-circle top at any width. Default aspect ratio is 3/4; the hero uses 5/7. Grain is the same SVG recipe at a fixed 0.42 opacity. The root has `aria-hidden="true"`, plus `data-testid="arch"` because a decorative element has no role or text to select it by.
- **Art**: `src/lib/arch-art.ts`. `artFor(seed)` returns an `ArchArt` (radial layers + base, all as palette `var(--g*)`), and `toBackground()` turns it into a CSS `background`. With no seed it returns `SIGNATURE_ART`: the old recipe plus a `--g-deep` layer at the foot. The seed is accepted but ignored until 05 plugs the slug hash in here. Filter ids come from a counter (`nextGrainFilterId`), not `Math.random`, so the HTML is the same on every build.
- **Hero**: `index.astro` is a `section` labelled by the `h1`. From 48rem up it is a `3fr 2fr` grid; below that it stacks with the arch **below** the text, at `min(72%, 18rem)` (position to confirm at the 07 review). Name uses `.text-hero` (Trocchi, `clamp(3.25rem, 1.5rem + 7vw, 7.5rem)`). The role line is `.text-label`. The bio is upright Lora at 20px (it was italic at 21px).
- **Config**: `SITE.role` placeholder added in `site.config.ts`.
- **Stopgap**: `PostCard` now draws `<Arch variant="row" />` (signature art on every row) until 05 replaces rows and gives each post its own art.
- `.text-display` was removed (unused now).
- **Tests** (`tests/hero.spec.ts`): the hero shows the name, role, bio and arch. The arch is absent from the accessibility tree (`ariaSnapshot` is empty). Round top and flat bottom are checked with hit testing at the corners. Grain is measured from pixels: texture inside the arch, none on the paper beside it. Day/night colours are compared on the arch's middle. Side by side on desktop, stacked on mobile. The grain and assistive-tech tests were checked to go red by breaking the behaviour. "No client JS" holds by construction (no `<script>` in the component) and has no dedicated test.

## Revision — sky hero (after review)

The user saw the first pass in the browser. The arch held the classic SaaS mesh gradient (cool blue→violet→pink→orange on warm paper, muddy middle, faint grain). A throwaway prototype compared four palettes: current, dawn/dusk sky, warm editorial, two-tone sun. The user picked **the sky with strong grain**, disliked the big arch in the hero, and asked for the gradient as the hero background. **Arches stay for posts** (05/06/09/10 unchanged).

- **Art is a sky**: `arch-art.ts` now describes a `SkyArt` (a vertical gradient from the top of the sky to the horizon, plus a low sun glow), still from palette variables. The palette (`--g-deep`, `--g1…--g5`) was reordered to run from the top of the sky (deep indigo / near-black navy) down to the sun (gold / ember). `artFor(seed)` stays as 05's hook: per-post art can move the sun and horizon and vary the mix.
- **Hero**: no arch. `Sky.astro` is a full-width background layer (`data-testid="sky"`, `aria-hidden`) built from `HERO_SKY`. It starts under the navbar (the hero pulls up by `--header-offset`, the new token `<main>` also uses) and ends where the paper begins. The text is single-column, cream (`--on-sky`, `--on-sky-secondary`), sitting on the deep upper sky; the sunrise stays low and clear of text. The hero's `background-color` is `--g-deep`, as a fallback and as what the contrast test measures against.
- **Grain**: one recipe in `Grain.astro`, shared by arches and the sky. It's stronger now (`overlay` at 0.75, up from `soft-light` 0.42), so the art reads as printed. Filter ids come from `lib/grain.ts`.
- `Arch` lost its `hero` variant. The 60/40 split is gone.
- **Tests**: `hero.spec.ts` covers name, role and bio on the sky; the sky spans the full width, is hidden from assistive tech, changes colour by theme, and has grain while the paper below it has none. Arches (checked on a post row) are hidden from assistive tech, have a round top and flat bottom, have grain, and change colour by theme.
- **Follow-up**: the hero fills the first screen (`min-height: 100svh`, with a `100vh` fallback). The text block is vertically centred, nudged slightly above the middle (more bottom padding than top) so it stays on the deep sky and the sunrise stays clear. It stays left-aligned, so it lines up with the navbar and the content edges. A test covers both: the sky matches the viewport height, and the text sits near the middle of the visible sky.
