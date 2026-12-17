Type: task
Blocked by: 01
Status: resolved

## Question

Define the CSS tokens (day/night theme variables + type scale) and build the theme toggle using `data-theme`.

Includes:

- Day (`:root`) and night (`:root[data-theme="dark"]`) colour variables, with the values the user already chose:
  - Day: `--g1:#8FB2FF; --g2:#C88BFF; --g3:#FF8FB8; --g4:#FFB07A; --g5:#FFD86B;`
  - Night: `--g1:#2E3AA0; --g2:#5488EC; --g3:#E274A0; --g4:#FF8A72; --g5:#FFC87C;`
  - Plus the reading surfaces the article pages need (warm paper by day, warm near-black by night).
- The full type scale (Trocchi for display/H1/H2, Lora for H3/lead/body/quote/meta) following the brief's sizes and line heights, 18px base.
- Trocchi + Lora fonts through `@fontsource` (self-hosted, not the Google Fonts CDN).
- Theme toggle: follows `prefers-color-scheme` on the first visit. Once the toggle is clicked, the choice is saved in `localStorage` and wins over the system setting on later visits. An inline script in `<head>` prevents a flash of the wrong theme.
- Respect `prefers-reduced-motion` (no theme transitions or animation when it's on).

## Answer

Everything is in `src/styles/global.css`, plus two supporting components.

> *Paper & Arches note:* the palette values above are being made stronger and deeper, and the `--surface-elevated` glass surface is being dropped. The toggle mechanism stays as is.

- **Colours**: `--g1`..`--g5` for day/night, plus `--surface`, `--surface-elevated`, `--text-primary`, `--text-secondary` and `--text-on-gradient`. The reading surfaces are warm paper `#fbf6ee` by day and warm near-black `#15100d` by night. All are set with `:root` / `:root[data-theme="dark"]`. `color-scheme` is set in both so native browser controls follow the theme too.
- **Type**: `--font-display` (Trocchi) and `--font-body` (Lora) are registered in a Tailwind v4 `@theme` block (CSS-first config). There are utility classes `.text-display/.text-h1/.text-h2/.text-h3/.text-lead/.text-body/.text-quote/.text-eyebrow` with the brief's exact sizes, line heights and letter spacing, 18px base. `.text-body` is capped at `max-width: 68ch` (inside the 65–72 range asked for).
- **Fonts**: `@fontsource/trocchi` (weight 400, the only one available) and `@fontsource/lora` (400, 400-italic, 600, 600-italic), imported directly in `global.css`. Self-hosted, with no requests to the Google Fonts CDN.
- **Theme toggle**: an `is:inline` script in the `<head>` of `src/layouts/Layout.astro` reads `localStorage.getItem('theme')`, falls back to `prefers-color-scheme` if nothing is saved, and only sets `data-theme="dark"` when needed. Day is the default on `:root` and needs no attribute. It runs before the first paint, so there's no flash. The actual button is `src/components/ThemeToggle.astro` (sun/moon icon, no framework JS). It flips the attribute and saves the explicit choice in `localStorage`, which beats `prefers-color-scheme` on later visits.
- **`prefers-reduced-motion`**: a global media query in `global.css` forces `animation-duration`/`transition-duration` to about 0 and `scroll-behavior: auto` when it's on.
- Checked by serving the page through Vite. Day and night `--g1` are in the compiled CSS, Trocchi's `@font-face` is there, and the no-flash and toggle scripts return 200 with no errors. The dev server responds cleanly. `astro check` wasn't run, because it asks to install `@astrojs/check` + `typescript` interactively, which was outside this ticket. No code with TS annotations that depend on it was touched.
