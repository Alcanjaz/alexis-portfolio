# alexis-portfolio

Alexis Schmoker's personal site, https://alexisch.dev. A static Astro 7 build with TypeScript, Tailwind 4 and MDX, tested with Playwright, managed with pnpm and served as Cloudflare static assets (`wrangler.jsonc`).

Specs, tickets and decisions live at ~/Documents/vaults/engineering/projects/alexis-portbrain/. Read ~/Documents/vaults/engineering/_conventions.md first.

## Commands

| Command | What it does |
|---|---|
| `pnpm dev` | Dev server on port 4321. Agents: `pnpm dev --background`, then `pnpm astro dev status`, `logs` or `stop` |
| `pnpm build`, `pnpm preview` | Builds to `dist/`, then serves it. Building needs network access for the fonts |
| `pnpm typecheck` | `astro check` |
| `pnpm test` | Builds the site and runs the Playwright suite against it, on port 4322 or `PW_PORT` |
| `pnpm test:install` | Installs the Chromium that the tests and the render scripts use |
| `pnpm test:screenshots` | Rewrites the screenshot baselines, after a visual change you meant to make |
| `pnpm og-card` | Re-renders the link preview card, `public/og-card.jpg` |
| `pnpm textures` | Re-renders the grain, the paper fibres and the portrait prints in `src/assets/` |

Before a PR, run `pnpm typecheck` and `pnpm test`. Agents need `ASTRO_PREVIEW_BACKGROUND=1 pnpm test`: otherwise Astro moves the preview server to the background and Playwright stops.

CI (`.github/workflows/ci.yml`) runs the typecheck and the tests on every PR, on Linux, and `main` only takes PRs where both pass. It skips the screenshot comparisons, so after a visual change run `pnpm test screenshots` on a Mac.

## Where things are

- `src/site.config.ts`: the site's text, links and settings. `BLOG_ENABLED` is `false` until there is real content: it hides the blog's links and home's latest posts, skips the articles, sends `/blog` home and keeps the blog out of the sitemap. Tests read it too.
- `src/styles/global.css`: the type scale (`--fs-*`), the text classes (`text-h1`, `text-body`…) and the art (grain, sky, stamp, arch, notes, print) as named utilities. Everything else is Tailwind classes in the markup.
- `src/lib/palette.ts`: every colour, day and night. After changing one, `pnpm textures` or `pnpm og-card` may need a run; the README says when.
- `src/layouts/Layout.astro`: the `<head>` of every page, with the theme script and the link preview tags.
- `tests/screenshots.spec.ts-snapshots/`: macOS-only baselines. Look at the new images before committing them.
