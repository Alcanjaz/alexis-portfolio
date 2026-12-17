Type: task
Labels: ready-for-agent
Status: ready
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

- [ ] Home shows exactly one featured post (the newest) and the rest as rows, up to 3 posts total
- [ ] Each post's arch looks different from the others
- [ ] The same post always gets the same art
- [ ] Row hover underlines the title and shifts the arch; nothing animates with reduced motion
- [ ] Test: exactly one featured post, and it's the newest
- [ ] Test: different posts give different art; the same post gives the same art across two builds
- [ ] Test: drafts are not listed
- [ ] Test: empty state shows with no posts (if practical to set up; otherwise check it by hand and say so)
- [ ] No sideways scrolling on mobile

## Blocked by

- [04 — Arch art and home hero](04-arch-art-and-home-hero.md)
