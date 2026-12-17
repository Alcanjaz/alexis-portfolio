Type: task
Blocked by: 01
Status: resolved

## Question

Set up the blog Content Collection with a Zod schema and a sample MDX article.

Includes:

- The minimal schema the user confirmed: `title` (string), `description` (string), `pubDate` (date), `tags` (array of strings, optional), `draft` (boolean, default `false`). No `category` or `coverImage` for now (see the map's "Not yet specified").
- Automatic reading time worked out from the content (not a manual frontmatter field).
- One sample MDX article with full frontmatter, to test the list and article page in ticket `05-base-layout-pages`.
- Content in `src/content/` (git-based Content Collections), nothing behind an API. See the Keystatic rule in the map's Notes.

## Answer

> *Paper & Arches note:* still current. The redesign changes nothing in the schema; per-post art comes from the slug.

- Added the `@astrojs/mdx` integration (through `astro add mdx`). It wasn't installed yet.
- `src/content.config.ts` (Astro 5+ Content Layer API, not the old `src/content/config.ts`): a `blog` collection with `loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/blog' })` and exactly the agreed Zod schema: `title` (string), `description` (string), `pubDate` (`z.coerce.date()`), `tags` (array of strings, optional), `draft` (boolean, default `false`). No `category` or `coverImage`, as decided.
- Automatic reading time: `src/lib/remark-reading-time.mjs`, a remark plugin (`mdast-util-to-string` + `reading-time`) that writes `readingTimeMinutes` into `remarkPluginFrontmatter`. It's plugged in through `markdown.remarkPlugins` in `astro.config.mjs`. Astro prints a non-blocking deprecation warning ("pass them to `unified({...})` from `@astrojs/markdown-remark` directly instead"). The old config still works because Astro converts it automatically; noted here in case a future pass should move to the new API.
- Sample article: `src/content/blog/hola-mundo.mdx`, with full frontmatter (including `tags`).
- Content lives in `src/content/blog/` (git-based, local Content Layer with `glob()`), nothing behind an API. This meets the Keystatic rule in the map's Notes.
- Checked with a temporary test page: `getCollection('blog')` returns the post with validated `data` (draft defaults to `false`, `pubDate` converted to a `Date`, `tags` present). `render(post)` exposes `remarkPluginFrontmatter.readingTimeMinutes` (it gave `1`), and the MDX `<Content />` renders correctly, including the `##` heading and the blockquote. The test page was deleted afterwards.
