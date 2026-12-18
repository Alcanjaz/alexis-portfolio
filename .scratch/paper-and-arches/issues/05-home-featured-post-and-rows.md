Type: task
Labels: ready-for-agent
Status: resolved
Spec: [Paper & Arches](../spec.md)

## What to build

The "Latest posts" section on the home page, with unique art for every post.

**Per-post art**: a pure function (same input → same output) turns a post's slug into an art layout. It hashes the slug to choose the radial-gradient positions, the angle, and which palette colours to use and in what order. It runs at build time and feeds the arch from ticket 04 through its seed. New MDX posts get art automatically, and nothing is added to frontmatter.

**The section**:
- The newest post is **featured**: a big arch, the title in Trocchi, the description, and mono meta (date · reading time).
- The next posts (up to 3 posts total) are compact **rows**: a small arch, Trocchi title, one-line description, and date and reading time in mono. Rows are separated by thin ink lines, not boxes.
- Hovering a row underlines its title and shifts its arch slightly (saturation or gradient offset), over 150–250ms. Both effects are off under reduced motion. Keyboard focus is visible on each row.
- Drafts never appear. With no published posts, a clear empty-state message shows.
- It looks right with 1 post and with many.

Reuse the existing published-posts helper as is. Remove the old post card component once nothing uses it.

## Acceptance criteria

- [x] Home shows exactly one featured post (the newest) and the rest as rows, up to 3 posts total
- [x] Each post's arch looks different from the others
- [x] The same post always gets the same art
- [x] Row hover underlines the title and shifts the arch; nothing animates with reduced motion
- [x] Test: exactly one featured post, and it's the newest
- [x] Test: different posts give different art; the same post gives the same art across two builds
- [x] Test: drafts are not listed
- [x] Test: empty state shows with no posts (if practical to set up; otherwise check it by hand and say so)
- [x] No sideways scrolling on mobile

## Blocked by

- [04 — Arch art and home hero](04-arch-art-and-home-hero.md)

## Answer

- **Per-post art**: `artFor(slug)` in `src/lib/arch-art.ts` hashes the slug (FNV-1a → mulberry32) and from it picks where the sun sits and how big it is, where its halo goes, the sky's angle (166–194°), how long the deep top lasts, and which middle palette colours appear and in what order (sometimes crossed), plus the horizon colour. It stays a sky: deep at the top, sun low. Everything is still palette `var(--g*)`, so it follows the theme. No seed still gives the signature art. `SkyArt` gained an `angle`.
- **`PostEntry.astro`** (replaces `PostCard`, deleted): one component, `variant: 'featured' | 'row'`, an `<article>` labelled by its title. The link wraps only the title, so its accessible name is the title, and it stretches over the whole entry (`::after`), so a click anywhere opens the post. Title sizes are `.text-featured-title` and `.text-row-title` in global.css. Featured: 22rem arch beside the text (stacked on mobile), large Trocchi title, description, mono meta. Row: 4.5rem arch, Trocchi title, one-line description (ellipsis), mono meta, thin ink line on top.
- **Hover/focus**: the title's underline fades in (200ms) and the arch saturates/brightens (200ms). The arch rule lives in `Arch.astro` and fires for any ancestor marked `data-arch-host` (on hover or keyboard focus) (no styling reached into Arch from the parent). Under reduced motion both changes still happen but instantly: the underline is the "clickable" cue and isn't motion.
- **Home**: the newest post is featured and the next (up to 3 total) are rows. The section is labelled "Últimos artículos". The empty state is unchanged.
- **/blog** now uses `PostEntry` rows too (needed to delete `PostCard`); ticket 08 still owns the rest of /blog.
- **Dates** are formatted in UTC (they showed one day early west of UTC).
- **Navbar fix (from 03)**: the see-through state was set by a script after the header, so a style pass could run first and the bar faded in on load (caught as a flaky contrast failure once home got longer). `data-at-top` now lives on `<html>`, set from a `<head>` script.
- **Tests** (`tests/latest-posts.spec.ts`): newest first and linked; exactly one big arch (the newest); no drafts; computed art differs between posts; **same art on a second build** (a real `astro build` into a temp dir, compared per post); **empty state** (builds a copy of the site with only the draft, with its own Astro/Vite caches); row hover underlines and shifts the arch over 150–250ms; a click on the arch opens the post. Helpers are in `tests/build.ts`. The art tests were checked to go red by ignoring the seed and by adding randomness. `@types/node` was added for the build helper.
