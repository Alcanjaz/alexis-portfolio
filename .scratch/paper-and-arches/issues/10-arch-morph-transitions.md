Type: task
Labels: ready-for-agent
Status: ready
Spec: [Paper & Arches](../spec.md)

## What to build

When a reader clicks a post in a list, that post's arch grows from the list into the article header, so moving between pages feels continuous.

Turn on Astro view transitions. Give each post's arch a transition name based on its slug, both in the lists (home featured, home rows, `/blog` rows) and in the article header. Only one arch per slug may exist on any page. With `prefers-reduced-motion` the morph is off. Browsers without view transitions just navigate normally.

Check that the theme toggle, the no-flash script and the saved theme still work after client-side navigation.

## Acceptance criteria

- [ ] Clicking a post on home or `/blog` morphs its arch into the article header
- [ ] No page ever has two arches with the same transition name
- [ ] With reduced motion, navigation happens with no morph or animation
- [ ] The theme toggle and saved theme still work after navigating between pages
- [ ] Test: with reduced motion, no transitions or animations run during navigation
- [ ] Test: the theme survives navigating from `/blog` to an article and back

## Blocked by

- [08 — `/blog` index as rows](08-blog-index-rows.md)
- [09 — Article header and body](09-article-header-and-body.md)
