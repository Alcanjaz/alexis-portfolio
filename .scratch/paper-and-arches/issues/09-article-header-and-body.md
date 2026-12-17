Type: task
Labels: ready-for-agent
Status: ready
Spec: [Paper & Arches](../spec.md)

## What to build

A new article page that opens strong and then gets out of the way.

**Header**: a mono line (date · reading time · tags), a large Trocchi title, and the description in italic Lora. The post's own arch sits beside the title on desktop and above it on mobile.

**Body**: calm text in a narrow column (about 65–70 characters per line) on solid paper. Prose styles follow the system:
- Trocchi headings and Lora body text
- Plex Mono code
- quotes marked with an ink rule
- lists and links (growing ink underline on hover) styled to match
- square corners on images and code blocks

Remove the old "solid reading panel" exception and the reduced-grain hero, since the whole page is now paper.

The page ends with the strip footer, with room for a future newsletter block.

## Acceptance criteria

- [ ] An article shows the mono meta line, large title, italic description and the post's arch
- [ ] The arch is beside the title on desktop and above it on mobile
- [ ] The arch matches that post's art in the lists
- [ ] The body column stays around 65–70 characters wide
- [ ] Headings, quotes, lists, links, code and images follow the system
- [ ] Test: meta line, title, description and arch are present
- [ ] Test: the article's art matches the same post's art in the list
- [ ] No sideways scrolling on mobile

## Blocked by

- [07 — Home review checkpoint](07-home-review-checkpoint.md)
