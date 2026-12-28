# Astro Starter Kit: Basics

```sh
pnpm create astro@latest -- --template basics
```

> 🧑‍🚀 **Seasoned astronaut?** Delete this file. Have fun!

## 🚀 Project Structure

Inside of your Astro project, you'll see the following folders and files:

```text
/
├── public/
│   └── favicon.svg
├── src
│   ├── assets
│   │   └── astro.svg
│   ├── components
│   │   └── Welcome.astro
│   ├── layouts
│   │   └── Layout.astro
│   └── pages
│       └── index.astro
└── package.json
```

To learn more about the folder structure of an Astro project, refer to [our guide on project structure](https://docs.astro.build/en/basics/project-structure/).

## 🧞 Commands

All commands are run from the root of the project, from a terminal:

| Command                   | Action                                           |
| :------------------------ | :----------------------------------------------- |
| `pnpm install`             | Installs dependencies                            |
| `pnpm dev`             | Starts local dev server at `localhost:4321`      |
| `pnpm build`           | Build your production site to `./dist/`          |
| `pnpm preview`         | Preview your build locally, before deploying     |
| `pnpm astro ...`       | Run CLI commands like `astro add`, `astro check` |
| `pnpm astro -- --help` | Get help using the Astro CLI                     |
| `pnpm og-card`         | Re-renders the link preview card, `public/og-card.jpg` |
| `pnpm textures`        | Re-renders the paper textures and the portrait's day and night prints, `src/assets/` |

## 🖼️ Link preview card

When the site's link is shared, the preview shows `public/og-card.jpg`: the "Drop me a line" postcard with the portrait print, lying on the hero's sky. It is a static file, so re-render it whenever the portrait, the postcard's heading or the domain changes:

```sh
pnpm og-card
```

The script (`scripts/render-og-card.ts`) starts `astro dev`, screenshots the card page (`src/og/OgCard.astro`, served at `/_og-card` in dev only) at 1200×630 with Playwright's Chromium, and writes the JPEG. Run `pnpm test:install` first if Chromium isn't installed. The card page is never part of `pnpm build`.

## 🎞️ Textures and the portrait print

The grain, the paper fibres and the tinted portrait are images in `src/assets/`, not live SVG filters: Safari recalculates such filters on every repaint, which made the site stutter on iPhones. Re-render them whenever the portrait (`public/about/alexis-cutout.webp`) or the palette's surface, sky, glow, duotone or figure colours change:

```sh
pnpm textures
```

## 👀 Want to learn more?

Feel free to check [our documentation](https://docs.astro.build) or jump into our [Discord server](https://astro.build/chat).
