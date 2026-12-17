Type: task
Labels: ready-for-agent
Status: resolved
Spec: [Paper & Arches](../spec.md)

## What to build

A Playwright test suite (`@playwright/test`) that builds and previews the real site, then visits the home page, `/blog` and an article in day and night themes, at desktop and mobile sizes. This is the only kind of test the spec allows, and every later ticket adds its checks here.

Add enough sample posts for list and per-post art tests to mean something: at least 2–3 published posts with different dates, plus 1 draft. They live in the normal git-based blog collection.

To prove the suite works, cover the theme behaviour that already exists today.

Tests check what a visitor can see or do (roles, text, landmarks). They never check internal CSS classes or component structure.

## Acceptance criteria

- [x] One command builds the site, starts a preview server and runs the suite
- [x] The suite visits home, `/blog` and one article, in both themes, at a desktop and a mobile size
- [x] Each page × theme × viewport saves a screenshot to a known folder for human review (no automatic screenshot comparison)
- [x] The collection has at least 3 published posts with different dates and 1 draft
- [x] Test: the toggle changes `data-theme`
- [x] Test: the theme choice survives a reload
- [x] Test: a first visit with `prefers-color-scheme: dark` shows night mode, and with `light` shows day mode
- [x] Test: drafts don't appear on `/blog` (this already works today)
- [x] The suite passes on the current site before any redesign work

## Blocked by

None — can start immediately.

## Answer

- `pnpm test` runs `@playwright/test`. Its `webServer` runs `pnpm build && pnpm preview --port 4322`, so a single command builds, previews and tests. There are two projects: `desktop` (1280×800) and `mobile` (Pixel 7, Chromium). If browsers are missing, run `pnpm test:install`.
- Shared fixtures (pages, sample posts, `expectTheme`, `postPath`) live in `tests/site.ts`. Specs: `theme.spec.ts`, `blog.spec.ts` (drafts are absent from `/blog` and have no public page; every published post is linked) and `screenshots.spec.ts`.
- Screenshots are saved to `tests/screenshots/<desktop|mobile>/<home|blog|article>-<light|dark>.png`, which is gitignored.
- Sample posts: `hola-mundo` (07-09), `notas-sobre-astro` (09-14), `el-arco-como-firma` (11-30), and the draft `borrador-sin-publicar` (12-10). The draft is dated newest on purpose, so a leaked draft would sort to the top.
- Checked that the tests can fail: publishing the draft and stopping the toggle from saving turned the matching tests red.
- Added `pnpm typecheck` (`astro check`). `typescript` is pinned to 6.x because `astro check` doesn't support TypeScript 7's native compiler yet.
