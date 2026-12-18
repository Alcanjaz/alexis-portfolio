Type: task
Labels: ready-for-agent
Status: open
Spec: [About section](../spec.md)

## What to build

Turn the about section into **a pile of six notes**, with the note from ticket 01 on top. Under it, with their edges and labels peeking out: an index card ("Ahora"), a long receipt ("Recorrido"), graph paper ("Herramientas"), a sticky note ("Cómo trabajo") and a postcard ("Hablemos"). Each paper has a day and a night version.

The visitor shuffles through the pile like a deck. "Siguiente nota", a click on the top note, → or a sideways swipe sends the top note under the pile, and the next one comes up. "Nota anterior" and ← go back. It wraps around, a "n / 6" counter shows where you are, and the section never changes height. Fast clicks all count and never leave a note mid-pose. With reduced motion the notes reorder instantly.

Screen readers read all six notes in content order without operating the deck. Without JavaScript the notes are laid out one after another.

Everything needed is in the spec, under "The pile": structure and depth poses, navigation and shuffle motion, accessibility and fallbacks, papers and colours, and the Spanish copy for each note. Only note 1's print reprints on a theme toggle; the other notes follow the page fade. The tools note's ✓ marks were confirmed by the author: keep them exactly as the spec lists them.

## Acceptance criteria

- [ ] The "Sobre mí" region holds six articles in content order, each named by its heading
- [ ] Notes 2–6 carry the spec's copy, stored in the site config; the postcard's email comes from the existing contact config, as a `mailto:` link, with no phone number
- [ ] The receipt lists all eight jobs and the "7+ años" total, marked up as a list or table
- [ ] The tools note has six ✓ marks (Next.js, TypeScript, Vitest, Playwright, GitLab CI, Claude Code), each with visually hidden text, not a bare glyph
- [ ] Each paper looks like its kind (index card rules, receipt zig-zag edges, graph grid, sticky note curl, postcard with sky stamp) in both themes
- [ ] All text on all six notes passes AA in both themes; adjust the spec's starting colours if needed
- [ ] Notes under the top one show their edge label; at most three are visible under it
- [ ] Next / previous work by button, arrow keys (focus in the deck), click on the top note (not on its links) and swipe on touch; vertical page scroll still works on phones
- [ ] The pile wraps both ways and the counter is a polite live region
- [ ] The shuffle takes about 350 ms; a new trigger mid-shuffle finishes the current one and starts the next
- [ ] The section's height is the same before and after any shuffle
- [ ] Only the top note's links are reachable with Tab; the controls have visible focus
- [ ] Reduced motion: no slide, instant reorder
- [ ] Without JavaScript all notes are visible one after another and the controls are hidden; no layout flash with JavaScript on
- [ ] No sideways scroll on mobile, no glass
- [ ] New pile tests from the spec pass on desktop and mobile; ticket 01's tests, `contrast.spec.ts`, `motion.spec.ts`, `focus.spec.ts` and `paper.spec.ts` still pass; home screenshots regenerated for review
- [ ] `pnpm typecheck` and the build pass

## Blocked by

- [01 — Top note and theme-aware print](01-top-note-and-theme-aware-print.md)
