# alexis-portfolio

My personal site: **[alexisch.dev](https://alexisch.dev)**. A static [Astro](https://astro.build) site in TypeScript and Tailwind, tested with Playwright and served as Cloudflare static assets.

![The site’s link preview: a postcard on a sunset sky with a taped photo, addressed to alexisch.dev](public/og-card.jpg)

## Run it

You need Node 22.12 or later and [pnpm](https://pnpm.io/installation).

```sh
pnpm install
pnpm dev
```

| Command | What it does |
| :-- | :-- |
| `pnpm dev` | Dev server at `localhost:4321` |
| `pnpm build` | Builds the site to `dist/`. Needs network access: it downloads the fonts |
| `pnpm preview` | Serves the build locally |
| `pnpm typecheck` | Checks the types with `astro check` |
| `pnpm test` | Builds the site and runs the Playwright tests against it. Run `pnpm test:install` once first |
| `pnpm test:screenshots` | Rewrites the screenshot baselines after an intended visual change |
| `pnpm og-card` | Re-renders the link preview card, `public/og-card.jpg` |
| `pnpm textures` | Re-renders the paper textures and the portrait prints in `src/assets/` |

## Where things are

- `src/site.config.ts`: the text, links and settings.
- `src/lib/palette.ts`: every colour, day and night, in OKLCH.
- `src/styles/global.css`: the type scale and the art (sky, stamps, papers, torn edges) as Tailwind utilities.
- `src/components/`: the note pile (`About.astro`), the project scenes (`Projects.astro`) and the rest.
- `tests/`: behaviour, accessibility and screenshot tests.

## Link preview card

When the site's link is shared, the preview shows `public/og-card.jpg`: the "Drop me a line" postcard with the portrait print, lying on the hero's sky. It is a static file, so re-render it whenever the portrait, the postcard's heading or the domain changes:

```sh
pnpm og-card
```

The script (`scripts/render-og-card.ts`) starts `astro dev`, screenshots the card page (`src/og/OgCard.astro`, served at `/_og-card` in dev only) at 1200×630 with Playwright's Chromium, and writes the JPEG. Run `pnpm test:install` first if Chromium isn't installed. The card page is never part of `pnpm build`.

## Textures and the portrait print

The grain, the paper fibres and the tinted portrait are images in `src/assets/`, not live SVG filters: Safari recalculates such filters on every repaint, which made the site stutter on iPhones. Re-render them whenever the portrait (`public/about/alexis-cutout.webp`) or the palette's surface, sky, glow, duotone or figure colours change:

```sh
pnpm textures
```
