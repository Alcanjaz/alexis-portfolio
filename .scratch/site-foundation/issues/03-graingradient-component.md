Type: task
Blocked by: 02
Status: resolved
Superseded by: [Paper & Arches](../../paper-and-arches/spec.md), ticket [04 — Arch art and home hero](../../paper-and-arches/issues/04-arch-art-and-home-hero.md)

> **Superseded.** This component is being adapted into, or replaced by, the new **arch** component. Its grain + gradient recipe is reused, but the `full-bleed` / `thumbnail` / `fixed-background` variants and the 0.25 "long read" grain opacity go away. Grain will only live inside arches. Kept here as history.

## Question

Build a reusable `<GrainGradient>` as a **plain Astro** component (no JS, no hydration) that draws the colour gradient + an SVG grain layer. It should work both full-bleed and as a small accent thumbnail.

Includes:

- Colour layer: stacked radial gradients using the theme variables (`--g1`..`--g5` from `02-theme-tokens-toggle`):

  ```css
  background:
    radial-gradient(130% 120% at 12% 10%, var(--g1), transparent 58%),
    radial-gradient(120% 120% at 85% 14%, var(--g2), transparent 54%),
    radial-gradient(140% 130% at 80% 60%, var(--g3), transparent 55%),
    radial-gradient(150% 150% at 26% 108%, var(--g4), transparent 58%),
    radial-gradient(175% 155% at 58% 122%, var(--g5), transparent 60%),
    var(--g1);
  ```

- Grain layer: an SVG `feTurbulence` filter (`type="fractalNoise"`, `baseFrequency ≈ 0.82`, `numOctaves = 3`) + `feColorMatrix type="saturate" values="0.2"`, overlaid with `mix-blend-mode: soft-light` at `opacity ≈ 0.42` (lowered to about 0.25 through props for long-read pages).
- Props: variant (`full-bleed` | `thumbnail`), a grain opacity override, and anything else the usage rules need (see the map's Notes: full-bleed only in the hero/OG images, thumbnail in blog cards, never behind article text).
- Respect `prefers-reduced-motion`: the component is already static (no animation), but confirm there's no transition or animation that should be turned off.

## Answer

`src/components/GrainGradient.astro`: a plain Astro component (no JS; confirmed 0 `astro-island` in the served HTML).

- Colour layer: the stacked radial-gradient `background`, exactly as in the recipe, using `var(--g1)`..`var(--g5)`. It picks up the theme automatically with no logic of its own.
- Grain layer: an absolutely positioned full-cover `<svg>` with a `<filter>` (`feTurbulence` fractalNoise, `baseFrequency=0.82`, `numOctaves=3`, `feColorMatrix saturate 0.2`) applied to a `<rect>`, with `mix-blend-mode: soft-light`. Each instance makes a unique filter `id` (`grain-${Math.random()...}`), so it can appear several times on one page without clashing. Checked with two instances at once: the ids were different.
- Props: `variant` (`'full-bleed' | 'thumbnail'`, default `'full-bleed'`), `grainOpacity` (default `0.42`, passed as the CSS variable `--grainOpacity` through `define:vars`; a page can lower it to `0.25` for long reads), and `class` (passed through for sizing/positioning, e.g. card thumbnails). The rules about *where* to use each variant (full-bleed only in the hero/OG images, thumbnail in cards, never behind article text) are documented in the map's Notes, not hardcoded in the component. Whoever uses it applies them (ticket `05-base-layout-pages`).
- `prefers-reduced-motion`: the component doesn't animate anything. A defensive rule forces `transition: none`/`animation: none` in case a future user adds one.
- Checked in the dev server: both variants render, the custom class passes through, `--grainOpacity` is correct per instance (0.42 and 0.25), and the compiled CSS confirms the gradient uses theme variables (not hardcoded colours). No errors in the logs.
