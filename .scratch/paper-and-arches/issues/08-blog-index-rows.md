Type: task
Labels: ready-for-agent
Status: done
Spec: [Paper & Arches](../spec.md)

## What to build

Turn `/blog` into a magazine-style table of contents. Every published post is a row, newest first. Rows look and behave the same as the home page rows: small per-post arch, Trocchi title, one-line description, date and reading time in mono, thin ink dividers, and the same hover and focus states. The page ends with the strip footer.

## Acceptance criteria

- [x] `/blog` lists every published post as a row, newest first
- [x] Each row's arch matches that post's art on the home page
- [x] Rows share their look and hover/focus behaviour with the home page rows (one shared piece, not a copy)
- [x] Test: every published post is listed, in date order, with no drafts
- [x] Test: the same post's art matches on home and `/blog`
- [x] Looks right with 1 post and with many; no sideways scrolling on mobile

## Blocked by

- [07 — Home review checkpoint](07-home-review-checkpoint.md)

## Notes (implementation)

- The page itself was already in place from ticket 05: `/blog` renders every published post through the same `PostEntry` component (`variant="row"`) as the home rows, and the layout's strip footer ends every page. Nothing was copied; the only per-page difference is the heading level (`h2` under the page's `h1`, `h3` under home's section heading).
- This ticket adds the missing checks in `tests/blog.spec.ts`: every published post listed, newest first (by position and by the dates shown), no drafts, every post a row (no featured one); each post's art matches home; a row looks the same on `/blog` as on home (arch size and art, title, description and meta type, divider); keyboard focus, hover and click-anywhere on `/blog` rows. The strip footer on `/blog` was already covered by `tests/footer.spec.ts`.
- Confirmed failing on purpose: the order test fails when posts sort oldest-first, the row-look test fails when `/blog` drops the row divider, and the focus test fails when the title underline drops `:focus-visible`. The art test isn't mutation-checked: both pages get their art from the same slug through the same component, so there is no page-level way to break only one of them.
- Shared test helpers (`HOME_POSTS`, `ROW_POST`, `latestPosts`, `postEntry`) moved into `tests/site.ts`, so the home and `/blog` specs use the same ones.
- 1 post vs many: checked by hand with temporary builds of the site holding 1 post and 40 posts, on desktop and phone. Rows only, dividers between them, no sideways scrolling at either size, short date on phones, strip footer at the bottom. No changes were needed. (Not an automated test: a page loaded from a build without its server has no stylesheet, so layout can't be measured that way.)
