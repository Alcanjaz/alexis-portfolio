# Site foundation

> **Superseded in part by [Paper & Arches](../paper-and-arches/spec.md).** The foundation below is done. The visual design it describes (full-bleed grainy hero, cards with gradient thumbnails, `GrainGradient` variants) is being replaced by the Paper & Arches redesign. Issues [03](issues/03-graingradient-component.md) and [05](issues/05-base-layout-pages.md) are marked as superseded. The setup, theme mechanism and blog collection still stand.

## Destination

The base system for the personal site (portfolio + blog), built and running:
- Astro + TypeScript + Tailwind + React setup
- day/night theme tokens with a toggle that remembers your choice
- a reusable `<GrainGradient>` component
- a blog content collection with a Zod schema and one sample article
- the full layout (header, hero, home, blog list with cards, article page, footer), using Trocchi + Lora and the grain usage rules

Placeholders are used wherever real content (name, bio, social links) isn't ready yet.

## Notes

- **This map did the work, not just the decisions.** Each ticket built its piece directly. The user confirmed this because the brief already settled almost every visual decision.
- Domain: a personal site with a portfolio, a landing page and a blog of short markdown/MDX articles. The user's main stack is React, TypeScript and Tailwind.
- Content must always live in git-based Astro Content Collections under `src/content/`, never behind an API. This keeps the door open for Keystatic later (don't build Keystatic now).
- No decision here may block adding a newsletter with Resend + React Email later (don't build it now).
- Theme words: **day** (sunrise, light) vs **night** (sunset, dark), set with `data-theme`. By default it follows `prefers-color-scheme` on the first visit. Once the user clicks the toggle, their choice is saved in `localStorage` and wins over the system setting. An inline script in `<head>` prevents a flash of the wrong theme.
- `<GrainGradient>` is a **plain Astro** component (no JS). It's purely visual. *(Being replaced by the arch component in Paper & Arches.)*
- Fonts (Trocchi, Lora) come from **`@fontsource`** (self-hosted), not the Google Fonts CDN.
- Minimal structure for this pass: home (hero + short bio + latest posts), a blog index and an article page. **No** separate "About" page and **no** "Projects" section yet. Simple header: name/handle + "Blog" link + theme toggle. Footer with contact/social links.
- Name/handle, bio and social links are **placeholders** until the user has real copy. See "Not yet specified".
- The grain recipe and gradient palette were set by the user and aren't open questions: baseFrequency ≈ 0.82, numOctaves 3, saturate 0.2, soft-light at 0.42 (0.25 for long reads). The day/night palettes were in the original prompt. *(Paper & Arches makes the palette stronger and drops the 0.25 long-read variant.)*
- The `astro` command isn't on the global PATH here. Always run it through `pnpm exec astro ...` (or the `package.json` scripts), never directly.
- **Astro scoped-styles gotcha**: say component A passes `class="x"` to child component B, and B puts that class on its own root element. Then A's `<style>` can't style `.x` with a normal selector. Astro tags the element with B's `data-astro-cid` (the component that defines it), not A's, so A's scoped selector never matches. Fix it with `:global(.x)` in A, or (better, when possible) have the child handle that case itself, as was done with the `full-bleed` variant of `GrainGradient`. This caused a real bug in `05-base-layout-pages` (invisible grain + a 0×0 thumbnail). Keep it in mind for any new component that takes a `class` from outside.
- `playwright` was added as a dev dependency so we can inspect the DOM and take screenshots to check things visually. There was no way to catch the bug above with curl or static HTML alone. *(Paper & Arches turns this into a real `@playwright/test` suite.)*
- `astro.config.mjs` uses `markdown.remarkPlugins` (for the reading-time remark plugin). Astro 7 prints a non-blocking deprecation warning suggesting a move to `unified({...})` from `@astrojs/markdown-remark`. It still works because Astro converts it automatically. Not urgent, but worth migrating if more remark/rehype plugins get added.

## Decisions so far

_(Nothing left to do here. All 5 tickets in this pass are resolved and the destination is reached. What comes next lives in "Not yet specified" and in [Paper & Arches](../paper-and-arches/spec.md).)_

- [Project setup](issues/01-scaffold-project.md): React + Tailwind (Vite plugin) + strict TS, installed with `astro add` using pnpm. React hydration checked; the dev server runs cleanly.
- [Theme tokens + toggle](issues/02-theme-tokens-toggle.md): day/night colour variables + reading surfaces, Trocchi/Lora type scale through `@fontsource`, a `data-theme` toggle with no flash + saved in `localStorage`, and `prefers-reduced-motion` support. All in `global.css` + `ThemeToggle.astro`.
- [GrainGradient](issues/03-graingradient-component.md) *(superseded)*: plain Astro component (no JS) in `GrainGradient.astro`. Gradient + SVG grain with a unique filter per instance, with `variant`/`grainOpacity`/`class` props.
- [Blog content collection](issues/04-blog-content-collection.md): added `@astrojs/mdx`, `src/content.config.ts` with a minimal Zod schema (title/description/pubDate/tags/draft), automatic reading time through a remark plugin, and a sample article at `src/content/blog/hola-mundo.mdx`.
- [Base layout and pages](issues/05-base-layout-pages.md) *(superseded)*: shared header/footer, `site.config.ts` holds the placeholder content, home (hero + bio + latest posts), blog index and article page, all following the grain rules and type scale. Production build checked end to end. Fixed after a real visual check (Playwright): the hero and card thumbnails were invisible because of the Astro scoped-styles gotcha (see Notes).

## Not yet specified

- Automatic OG image generation (1200×630) per article. Explicitly left until the base site works. A render library still needs choosing (satori/`@vercel/og`, `astro-og-canvas`, etc.).
- Real site content: final name/handle, bio, social/contact links. Placeholders for now; filled in when the user is ready.
- A "Projects/Work" section for the portfolio. Left out of this pass because there's no real content yet; it gets specified when the user has projects to show.
- Mapping blog categories to parts of the palette (a future idea from the user, not prioritised).

## Out of scope

- **Keystatic as a CMS**: explicitly for later. It becomes its own new effort (map) when the user asks. This map's only job is not to block it (git-based content, see Notes).
- **Newsletter through Resend + React Email**: explicitly for later, as a separate effort. This map only avoids decisions that would block it.
