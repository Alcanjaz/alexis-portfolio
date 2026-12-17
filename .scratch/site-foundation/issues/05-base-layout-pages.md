Type: task
Blocked by: 02, 03, 04
Status: resolved
Superseded by: [Paper & Arches](../../paper-and-arches/spec.md), tickets 02–10

> **Superseded.** The layout described here is being redesigned by Paper & Arches: full-bleed gradient hero with white text, post cards with gradient thumbnails, an article hero with reduced grain, and the glass panels added later. The parts that stay are the central site config (`site.config.ts`), the published-posts helper, the shared header/footer in the layout, and the page routes. Kept here as history.

## Question

Build the base layout and pages: header, hero, home, blog list with cards, article page and footer. Apply the type system (`02-theme-tokens-toggle`) and the grain usage rules (`03-graingradient-component`) to the sample content (`04-blog-content-collection`).

Includes:

- **Header** (on every page): name/handle on the left (links home; a placeholder until the user adds the real one), a "Blog" link on the right, and the theme toggle.
- **Footer**: contact and social links (placeholders such as email and GitHub until the user adds the real ones).
- **Home**: a full-bleed hero with `<GrainGradient variant="full-bleed">` and a white Trocchi title with a subtle text shadow, anchored to the top where the blue dominates (for contrast). A short bio (placeholder) underneath, then a list of the latest blog posts below the hero. No "About" or "Projects" section (see the map's Notes).
- **Blog index**: cards with `<GrainGradient variant="thumbnail">` as a small accent thumbnail. The card body sits on a plain warm surface with no grain.
- **Article page**: a plain surface (warm paper by day, warm near-black by night). Grain only in the post's hero (reduced opacity, about 0.25, for long reads), never behind the text. Apply the full type scale (H1, H2, H3, lead, body, quote, meta/eyebrow) and a 65–72 character line length in the body.
- Check in the browser (`astro dev --background`): header/footer navigation, both themes (toggle + saved choice), and the three surfaces (hero with grain, cards with thumbnails, article with no grain in the body).

## Answer

- **`src/site.config.ts`**: new. It holds the placeholder content (`SITE.title/handle/description/bio`, `SOCIAL_LINKS`) in one file. Edit this when the user adds their real name, bio and social links (see the map's "Not yet specified").
- **`src/lib/posts.ts`**: a `getPublishedPosts()` helper. It removes drafts, sorts by `pubDate` (newest first), and gets each post's `readingTimeMinutes` through `render()`. Home and the blog index both use it, so the logic isn't duplicated.
- **`Header.astro`** / **`Footer.astro`**: new, mounted from `Layout.astro` so they're on every page. Header: handle (links to `/`) + "Blog" link + `ThemeToggle`. Footer: `SOCIAL_LINKS` (placeholder) + year.
- **`Layout.astro`**: now takes `title`/`description`, wraps `<slot />` with `Header`/`Footer`, and sets `lang="es"` (the site's content is in Spanish).
- **`PostCard.astro`**: new, used by home and `/blog`. A `<GrainGradient variant="thumbnail">` accent thumbnail + a card body on plain `--surface-elevated` (no grain), date/reading time in `.text-eyebrow`, title in `.text-h3`.
- **`global.css`**: added a `.prose` block. It maps the raw `h2`/`h3`/`p`/`blockquote` from rendered Markdown onto the type scale, so each tag in `<Content />` doesn't need marking up.
- **Home** (`src/pages/index.astro`, rewritten; the Astro starter files `Welcome.astro`, `astro.svg` and `background.svg` were deleted, with nothing left pointing to them): a full-bleed hero with `<GrainGradient variant="full-bleed">` as an absolute background. The content is anchored top-left (`align-items: flex-start`, no `text-align: center`), matching the blue (`--g1`) blob that dominates that corner. The `.text-display` title is white with a `text-shadow`. The bio below is in see-through white italics, also with a `text-shadow` for contrast. Under the hero, the latest 3 posts through `PostCard`. No "About" or "Projects" section.
- **Blog index** (`src/pages/blog/index.astro`): lists every `PostCard`. The card body is on a plain surface with no grain; the thumbnail is the only grainy area.
- **Article page** (`src/pages/blog/[slug].astro`, with `getStaticPaths()`; output is static): a full-bleed hero with `grainOpacity={0.25}` (lowered for long reads) and a white title with a text shadow anchored to the top. Below, a plain surface (`--surface`, no grain) with the body in `.prose` (68ch line length). Meta (date + reading minutes) in `.text-eyebrow`.
- Checked: all three pages (`/`, `/blog`, `/blog/hola-mundo`) return 200 with no errors in the dev server. Header, footer and toggle are on all three. A real card on `/blog` has the right `href`. `.prose` wraps the `h2`/blockquote from the sample MDX. The post hero's `grainOpacity` is confirmed at `0.25`, vs the `0.42` default on home. `pnpm exec astro build` ran end to end: it builds the 3 static routes with no errors (`dist/` cleaned up afterwards; it's already in `.gitignore`).

**Fix after a visual check.** The user reported that everything looked "a bit broken", with a night-mode screenshot. The first check had only looked at network/HTML/static CSS and missed a real rendering bug. I installed Playwright (kept as a project dev dependency) to inspect the DOM and take screenshots, and found two bugs of the same kind:

1. The `GrainGradient` background in the heroes (home and article) had `height: 0`, so it was invisible. Cause: the page passed `class="hero__background"` with `position: absolute`, but Astro's *scoped styles* tag an element with the `data-astro-cid` of the component **that defines it** (`GrainGradient`), not the page's. So the selector `.hero__background[data-astro-cid-de-index.astro]` never matched anything.
2. The same problem in the `PostCard` thumbnail: `.post-card__thumb { width: 6rem; height: 6rem; }` was never applied, so the thumbnail was 0×0.

Fix: instead of fighting specificity between stylesheets, the `full-bleed` variant of `GrainGradient` now positions itself (`position: absolute; inset: 0;` inside the component; see `03-graingradient-component`, this adjusts that decision). The page no longer needs to position it from outside. `PostCard` does need to control the size from outside, since each user might want a different size, so its rule became `:global(.post-card__thumb)`. That's the correct Astro pattern for styling an element that lives inside a child component.

Checked again with Playwright: full-page screenshots of the 3 pages in both themes (gradient and grain visible, thumbnail a correct 96×96px, no console errors), plus a real click test on the toggle confirming that `data-theme` changes and is still saved in `localStorage` after a reload. The diagnostic scripts were temporary and have been deleted. No debug files remain in the repo, only `playwright` in `devDependencies`.
