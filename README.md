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
| `pnpm og-card`         | Re-renders the link preview card, `public/og-card.png` |

## 🖼️ Link preview card

When the site's link is shared, the preview shows `public/og-card.png`: the "Drop me a line" postcard with the portrait print, lying on the hero's sky. It is a static file, so re-render it whenever the portrait, the postcard's heading or the domain changes:

```sh
pnpm og-card
```

The script (`scripts/render-og-card.ts`) starts `astro dev`, screenshots the card page (`src/og/OgCard.astro`, served at `/_og-card` in dev only) at 1200×630 with Playwright's Chromium, and writes the PNG. Run `pnpm test:install` first if Chromium isn't installed. The card page is never part of `pnpm build`.

## 👀 Want to learn more?

Feel free to check [our documentation](https://docs.astro.build) or jump into our [Discord server](https://astro.build/chat).
