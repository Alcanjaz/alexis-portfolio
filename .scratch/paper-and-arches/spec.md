Type: spec
Labels: ready-for-agent
Status: ready
Replaces: liquid-glass (deleted — the glass redesign was dropped during the grilling session)
Tickets: [issues/](issues/) — 10 tickets, home page first

# Paper & Arches — site redesign

## Problem

The site looks generic and has no personality.

- The grainy pastel gradient sits behind everything like wallpaper, so it says nothing.
- The "liquid glass" panels don't look like glass. A smooth gradient has no detail to blur, so they just look like washed-out rectangles.
- Header, hero, cards and footer all get the same pink see-through treatment. Nothing stands out and the eye has nowhere to land.
- The hero leaves half the screen empty.
- Every post thumbnail is the same gradient, so it tells you nothing.
- Corners are inconsistent: panels are square, thumbnails are rounded.
- The navbar spreads its items out oddly (`space-around`).

It feels like any SaaS landing page, not like *the author's* site.

## Solution

A "paper & arches" redesign. The **content** reads calm and editorial with a technical touch. The **UI** is bold and memorable.

- The base is **warm paper**: cream with ink in day mode, warm charcoal with cream in night mode. Flat and solid. No glass.
- The grainy gradient stops being a background and becomes **art**. It only appears inside one signature shape, the **arch** (round top, flat bottom), in a few chosen places: the hero, posts, and the footer sign-off. Grain only lives inside arches.
- The day/night palettes keep their colours (sunrise / sunset) but get **stronger and deeper**, so arches read as objects sitting on the paper.
- Fonts: Trocchi for display (much bigger than now), Lora for reading, and **IBM Plex Mono** for meta info (dates, tags, reading time, nav, code), usually in small uppercase letters with wide spacing.
- Everything that isn't art has square corners.
- Each post gets **its own art, generated from its slug**. That arch **morphs** from the post list into the article header using view transitions.

## User stories

### Identity and first impression
1. As a visitor, I want the home page to have a clear layout with an obvious focal point, so I know whose site this is within seconds.
2. As a visitor, I want to see the author's name in huge display type, so identity is the first thing I notice.
3. As a visitor, I want a short mono line (role · location · current work), so I get quick, technical-sounding context.
4. As a visitor, I want a short bio in Lora next to the name, so I learn about the author without hunting for an "About" page.
5. As a visitor, I want a large arch-shaped artwork next to the name, so the site feels distinctive.
6. As a visitor, I want the site not to look like a generic SaaS template, so I see the author as someone with taste.
7. As the author, I want the arch to be a recognisable shape repeated across the site, so it works as a personal brand.

### Surface, colour and texture
8. As a reader, I want text to always sit on solid, flat paper, so reading is comfortable with no visual noise behind it.
9. As a reader, I want the paper to be warm (cream by day, warm charcoal by night), not pure white or black, so reading feels relaxed.
10. As a visitor, I want the gradient art to be rich and deep, so it reads as a deliberate object, not a pastel wash.
11. As a visitor, I want grain on the art but not on the paper, so arches feel physical against a clean page.
12. As a visitor, I want night mode to use the same colour family (sunset) as day mode (sunrise), so both themes feel consistent.

### Day/night theme
13. As a first-time visitor, I want the theme to follow my system setting, so I don't see a theme I didn't choose.
14. As a visitor, I want to switch day/night with the navbar toggle.
15. As a returning visitor, I want the site to remember my choice.
16. As a visitor, I want no flash of the wrong theme on load.
17. As a visitor, I want switching themes to fade smoothly instead of jumping.

### Typography
18. As a reader, I want headings in large Trocchi, so the hierarchy is obvious and the page has character.
19. As a reader, I want body text in Lora at about 65–70 characters per line, so long articles don't tire me.
20. As a technical reader, I want dates, reading time, tags and nav links in mono, so meta info stands apart from content.
21. As a technical reader, I want code (inline and blocks) in IBM Plex Mono.
22. As the site owner, I want all fonts self-hosted through `@fontsource`, so the site doesn't depend on an outside CDN.

### Navbar
23. As a reader of a long article, I want the navbar to stay stuck to the top, so I can get back to the blog or switch theme without scrolling up.
24. As a reader, I want the navbar to have a solid paper background and a thin ink line underneath, so content scrolling behind it never gets in the way.
25. As a visitor, I want the handle on the left, mono links next to it and the toggle on the right, all lined up with the content edges.
26. As a reader, I want headings never hidden under the sticky navbar when I jump to an anchor.

### Post lists
27. As a home page visitor, I want the newest post shown large (big arch + title + description).
28. As a home page visitor, I want older posts shown as compact rows, so I can scan quickly.
29. As a `/blog` visitor, I want every published post as a row (small arch, Trocchi title, one-line description, date and reading time in mono), like a magazine table of contents.
30. As a visitor, I want rows separated by thin ink lines instead of boxes, so the page feels light.
31. As a visitor, I want each post to have a differently coloured arch, so I can tell posts apart at a glance.
32. As a returning visitor, I want a post's arch to always look the same.
33. As a visitor, I want a row's title to underline and its arch to shift slightly on hover, so I know it's clickable.
34. As a visitor, I want lists to look good with 1 post or 100.
35. As a visitor, I want draft posts to never appear in any list.
36. As a home page visitor, I want a clear empty-state message when there are no published posts.

### Article
37. As a reader, I want an article to open with a mono line (date · reading time · tags), a large Trocchi title and the description in italic Lora.
38. As a reader, I want the post's arch next to the title (large on desktop, above the title on mobile).
39. As a reader, I want everything under the header to be calm text in a narrow column on paper.
40. As a reader, I want a post's arch to "grow" from the list into the article header when I click it, so moving between pages feels continuous.
41. As a reader, I want headings, quotes, lists, links and images in the body to follow the system (Trocchi, Lora, mono, square corners).

### Footer
42. As a home page visitor, I want a big closing footer (a Trocchi line like "Write to me", email, social links in mono, a large arch cropped by the page edge), so I know how to get in touch and the page feels finished.
43. As a reader on an article or `/blog`, I want a single thin footer line (© year · email · GitHub in mono), so it doesn't compete with what I just read.
44. As the author, I want the article footer to leave room for a newsletter later, so I don't have to redesign it.

### Responsive and accessibility
45. As a mobile visitor, I want the hero to stack the arch and the name readably.
46. As a mobile visitor, I want post rows and the article header to reflow with no sideways scrolling.
47. As a visitor with `prefers-reduced-motion`, I want hover animations, the theme fade and the arch morph turned off.
48. As a screen reader user, I want decorative arches hidden, so I don't hear noise.
49. As a visitor, I want all text to meet WCAG AA contrast on the paper in both themes.
50. As a keyboard user, I want a visible focus ring on links, rows and the toggle.

### Author / upkeep
51. As the author, I want a new MDX post to get its art automatically, so I don't design anything per post.
52. As the author, I want my name, handle, bio, mono line and links to stay in the central site config, so I change copy in one place.
53. As the author, I want to review the finished home page in both themes and on mobile before the design spreads to other pages, so I can correct course early.
54. As the author, I want content to stay in git-based content collections, so Keystatic can still be added later.

## Implementation decisions

> **Revised 2026-12-18 (ticket 07 review):** the home page is approved. The night `--g-deep` is lifted to `#0e1138`; the other palette values are final (see [ticket 07](issues/07-home-review-checkpoint.md)). The "arch above or below the name" question no longer applies, because the hero has no arch. On phones, rows (home and `/blog`) wrap their description in full and use a short date; the one-line description of story 29 applies from tablet width up.

> **Revised 2026-12-18 (ticket 06 review):** there is **one footer, the strip**, on every page, home included. The big "sign-off" footer (story 42) and the footer arch are dropped. Stories 43–44 still apply.

> **Revised 2026-12-17 (ticket 04 review):** the art is a **sky** (dawn by day, dusk by night: a vertical gradient from the top of the sky to the horizon, with a low sun), not a mesh gradient. The **home hero is a full-width sky band** with cream text on its deep upper part, instead of a split with a large arch. **Arches stay** for posts, the article header and the footer, as windows onto the same sky. Grain is stronger (`overlay` 0.75) and lives only in the art (the hero sky and arches). See [ticket 04](issues/04-arch-art-and-home-hero.md#revision--sky-hero-after-review).

### Rollout order
1. **Home page first**: tokens and stronger palette, Plex Mono, the arch component with per-post art, sticky navbar, split hero, featured post + rows, big closing footer. Then **the user reviews it** in both themes and on mobile before anything else.
2. **`/blog` and the article page**: row index, article header, one-line footer, arch morph with view transitions.

### Tokens and theme
- The current reading surfaces stay as the "paper" (day: cream / ink; night: warm charcoal / cream). The "elevated" surface is no longer used for glass panels.
- The day (sunrise) and night (sunset) gradient palettes keep their colours but get more saturated and deeper, with one extra dark stop for depth. Final values are tuned by eye in the browser, not decided upfront.
- Add a thin ink line token (borders and dividers) for each theme.
- Remove all glass styling: glass panel classes, `backdrop-filter`, the fixed full-screen background, panel shadows, and the fixed-background gradient variant.
- The theme mechanism (`data-theme`, system setting on first visit, saved in `localStorage`, no-flash script in `<head>`) stays the same. Add a colour fade when switching themes, turned off under reduced motion.

### Typography
- Add IBM Plex Mono through `@fontsource` (regular and medium weights) as the third font family (`--font-mono`).
- A much larger display size for the hero name (fluid with `clamp()`), plus sizes for the article title, featured title and row title.
- A "mono label" style: uppercase, small, wide letter spacing, secondary colour. Used for dates, reading time, tags, navbar links, the hero role line and the one-line footer.

### Arch component (the new core piece)
- A plain Astro component (no client JS) that draws the grainy gradient clipped to an arch: a half-circle top, flat bottom, taller than wide by default. It reuses the existing grain and gradient recipe; the current gradient component is adapted or folded into it.
- What it takes in: an optional **seed** (the post slug; with no seed it draws the hero's "signature" art), a **size/variant** (hero, featured, row, article header, footer), and an optional **transition name** for view transitions.
- **Per-post art**: a pure function (same seed in → same art out) hashes the slug and uses it to pick the radial-gradient positions, the angle, and the order/subset of palette colours. It runs at build time. The art uses the palette's CSS variables, not fixed colours, so each post's art switches correctly between day and night.
- Grain only lives inside the arch, at a fixed opacity. There is no "long read" variant anymore.
- The arch is decorative and hidden from assistive tech.
- It avoids the Astro scoped-styles gotcha described in `site-foundation`: the arch handles its own variants internally instead of relying on classes passed in from outside.

### Layout
- One shared content width (a container) that the navbar, hero, lists and footer all line up to.
- Article reading column of about 65–70 characters.
- Everything that isn't art has square corners (radius 0). Dividers are thin ink lines, with no boxes or shadows.

### Navbar
- Sticky at the top, solid paper background (no blur), thin line at the bottom. Handle on the left (Trocchi), a "Blog" link in the mono label style, toggle on the right, all lined up with the container.
- `scroll-padding-top` set to the navbar's height so anchors aren't hidden.

### Home
- Uneven split hero: about 60% for the display name, mono role line and Lora bio; about 40% for the large signature arch. On mobile they stack (arch above or below, decided at review).
- Add the mono role line to the central site config as a placeholder, next to name, handle, bio and links.
- "Latest posts": the newest post as the **featured** one (big arch + title + description + mono meta); the next ones (up to 3 total) as **rows**. Keep the empty state.
- Big closing footer ("sign-off" variant).

### `/blog`
- Every published post as a row, newest first. One-line footer.

### Article
- Header: mono line (date · reading time · tags), large Trocchi title, italic Lora description, the post's arch beside it (desktop) or above it (mobile).
- Body: narrow column on paper, with prose styles that match the system (Trocchi headings, Lora body, Plex Mono code, quotes with an ink rule, square corners on images and code blocks). Drop the old "solid reading panel" exception, since the whole page is now solid paper.
- One-line footer with room for a future newsletter block.

### Footer
- One component with two variants: **sign-off** (home) and **strip** (everywhere else). The layout or page picks the variant.

### Motion
- CSS hovers, 150–250ms: links get a growing ink underline; on rows, the title underlines and the arch shifts slightly (saturation or gradient offset).
- Turn on Astro view transitions. Each post's arch gets a transition name based on its slug, both in the list and in the article header, so it morphs from one to the other. Only one arch per slug can exist on a page.
- All motion is turned off under `prefers-reduced-motion`.

### Content
- No changes to the blog collection schema. Per-post art comes from the slug, not from frontmatter.
- The existing helper that lists published posts (sorted by date, drafts removed, reading time added) is reused as is.

## Testing decisions

- **One test boundary: the rendered site, driven by Playwright** (`@playwright/test`). Tests build and preview the site, then visit home, `/blog` and an article in both themes on desktop and mobile. No Vitest or unit tests for now; the per-post art function is checked through what it renders.
- **What makes a good test here**: it checks what a visitor can observe (what shows, where, what happens on scroll/click, what changes between themes). It never checks internal CSS classes or component structure. Prefer selecting by role, text and landmarks, and add test attributes only where there's no other way.
- **What gets tested**:
  - The navbar stays visible at the top after scrolling, and an anchor-linked heading isn't hidden under it.
  - The hero shows the site name, the bio and an arch.
  - Home: exactly one featured post (the newest) and the rest as rows. With no posts, the empty state shows (if it's practical to set up).
  - `/blog`: every published post as a row, sorted by date, no drafts.
  - Per-post art: different posts give different art; the same post gives the same art across two builds and in the list vs the article.
  - Article: meta line, title, description and arch are all present.
  - Footer: sign-off on home, strip on `/blog` and articles.
  - Theme: the toggle changes `data-theme`, the choice survives a reload, and the first visit follows `prefers-color-scheme`.
  - Reduced motion: with `prefers-reduced-motion: reduce`, no transitions or animations run.
  - No sideways scrolling on mobile.
- **Visual review**: the tests also save screenshots of every page × theme × viewport for the human review after rollout step 1. These are not automatic visual regression tests (for now).
- **Prior art**: the throwaway Playwright scripts used in `site-foundation` to catch the scoped-styles bug (since deleted). This spec turns them into a real suite.
- The tests need sample content with at least 2–3 published posts and 1 draft, so list and per-post art tests mean something. The site has only one post today.

## Out of scope

- An interactive/animated hero gradient (reacting to cursor, scroll or time). That's the next project; the hero leaves room for it.
- Subtle grain over the whole paper. Noted as an experiment to try visually, not built.
- Palettes per tag/category (tag picks the colour family, slug varies within it) and colour overrides in frontmatter.
- Other hero ideas: a full-width art band, type only with a small accent, gradient inside the letters.
- Other art shapes: circle, organic blob.
- Staggered entrance animations and scaling the featured post on hover.
- Real content (name, bio, role line, links). Placeholders stay for now.
- OG images, a Projects section, Keystatic, and a newsletter with Resend + React Email. These are still pending from `site-foundation`, and this redesign must not block them.
- Automatic screenshot-based visual regression.
- Fallbacks for browsers without view transitions beyond "it just navigates without the morph".

## Further notes

- This replaces the `liquid-glass` effort, which was deleted along with its check scripts. Some glass styles are still in the code (global styles, header, footer, post card, home). This redesign removes them.
- `astro` is not on the global PATH. Use `pnpm exec astro ...` or the `package.json` scripts.
- Astro scoped-styles gotcha (see Notes in `../site-foundation/map.md`): any component that receives `class` from outside must handle its variants internally, or the parent must use `:global()`.
- The user review after the home page is a hard checkpoint. Don't start `/blog` or the article page without approval.
- Decisions made in the grilling session (2026-12-17): feel (editorial + technical content, bold UI) · gradient as art · warm paper · Trocchi + Lora + Plex Mono · split hero · square UI + arch · per-post art from the slug · featured + rows / rows only · article header with arch · sticky navbar · sign-off/strip footer · stronger palette · subtle hovers + arch morph · grain only in arches · home page first.
