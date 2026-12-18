Type: spec
Labels: ready-for-agent
Status: ready
Prototype: three rounds on `/` behind a dev-only variant switcher (deleted), for the top note. The pile of notes under it was decided in discussion, without a prototype. The verdicts are recorded below.

# About section — a pile of notes, topped by a hand-cut print on a ruled sheet

## Problem

The home page says who the author is (name, role, a two-line bio in the hero), but nothing more. A visitor who scrolls past the hero hits the footer. There's no face, nothing personal, and no reason to trust there's a real person behind the site. There's also nowhere to read what the author has actually done: current role, past clients, stack, how they work, how to reach them. Today that lives only in a PDF résumé.

The author has a portrait they want to show. A plain photo would clash with the site, though. Everything else is "paper & arches": warm paper, grainy sky gradients, square corners, no glass. A raw phone photo with a black background would look pasted in.

## Solution

An **about section** right under the hero, built like **a pile of notes on a desk**. Six notes, each on a different kind of paper that suits its content, stacked with their edges peeking out. The reader shuffles through them like a deck: the top note slides off and tucks under the pile, and the next one is on top.

| # | Paper | Edge label | Content |
|---|---|---|---|
| 1 | Ruled sheet + hand-cut print | Sobre mí | Greeting, quote, short bio, portrait |
| 2 | Index card | Ahora | Current role at Forté Group |
| 3 | Long receipt | Recorrido | Every job with dates, "Total: 7+ años" |
| 4 | Graph paper | Herramientas | The stack in five groups |
| 5 | Sticky note | Cómo trabajo | How the author works with a team |
| 6 | Postcard | Hablemos | Location, languages, email |

**The top note (note 1)** is the one designed over three prototype rounds:

- A **ruled sheet** (a notebook page, tilted −0.4°) holds the text: a mono label, a display heading, a quote, and a short bio.
- The **portrait is a hand-cut piece of a print**, taped to the sheet with two pieces of masking tape on opposite corners. It overlaps the sheet's top edge. Three edges are cut with scissors (slightly off-square) and the bottom is **torn**.
- The print shows the author **in front of the hero's sky**. The whole print (sky + figure) is run through a **two-ink duotone** with paper fibres and grain, so it reads as one printed photo, not a cutout on a gradient.
- **The print follows the theme.** By day it's printed in the day inks and day sky (dusk). By night it's in the night inks and night sky. The sheet itself becomes **navy card stock** with cream text at night.
- When the reader toggles the theme, the photo is **reprinted grain by grain**: the new print appears speck by speck through a noise threshold, over 450 ms. With reduced motion it swaps instantly.

## User stories

### Getting to know the author
1. As a visitor, I want an about section right after the hero, so I learn who the author is without hunting for another page.
2. As a visitor, I want to see the author's face, so the site feels like it belongs to a real person.
3. As a visitor, I want a short, friendly heading ("Hola, soy Alexis."), so the tone is personal, not corporate.
4. As a visitor, I want a one-line quote that sums up how the author works, so I get their attitude in a glance.
5. As a visitor, I want a short paragraph on experience and current focus, so I understand what the author does today.
6. As a visitor, I want a small mono label ("Sobre mí · Córdoba, 2026"), so the section is introduced in the same meta style as the rest of the site.
7. As a recruiter or client, I want the bio to mention years of experience, industries and current focus, so I can tell quickly whether the author fits.

### The sheet
8. As a visitor, I want the text to sit on a ruled sheet, so the section feels like a page from the author's notebook.
9. As a visitor, I want the sheet to be very slightly tilted, so it feels placed by hand but still easy to read.
10. As a reader, I want the text on the sheet to stay crisp and solid, so the paper effect never hurts reading.
11. As a reader, I want the ruled lines to be faint, so they add texture without competing with the text.
12. As a night-mode reader, I want the sheet to become navy card stock with cream text, so it doesn't glare like a bright rectangle on a dark page.
13. As a reader in either theme, I want all text on the sheet to pass WCAG AA contrast.

### The print
14. As a visitor, I want the portrait to look like a printed photo, not a digital image, so it matches the site's paper world.
15. As a visitor, I want the print to use the same colours as the hero sky, so the photo feels like part of the site's art.
16. As a visitor, I want the sky behind the author in the print, so the photo connects to the hero I just scrolled past.
17. As a visitor, I want the print to look cut with scissors (slightly off-square) with a torn bottom edge, so it feels like a found object.
18. As a visitor, I want the print held on by masking tape on two corners, so it looks physically attached to the sheet.
19. As a visitor, I want the print to overlap the top edge of the sheet and tilt slightly the other way, so the composition feels layered and alive.
20. As a visitor, I want visible paper fibres and grain on the print, so it has the same physical texture as the arches.
21. As a visitor, I want the print's shadow to follow its cut and torn shape, so it looks like a real piece of paper lifting off the page.

### Day and night
22. As a day-mode visitor, I want the print in day inks (deep blue shadows, coral midtones, cream highlights) with the day sky, so it reads as a dusk photo.
23. As a night-mode visitor, I want the print in night inks (deep navy, plum, orange, warm cream) with the night sky, so it reads as the same photo at night.
24. As a first-time visitor, I want the print and sheet to match my system theme on first paint, with no flash of the other theme.
25. As a visitor toggling the theme, I want the photo to be reprinted grain by grain, so the switch feels like ink, not like a tint change.
26. As a visitor toggling the theme, I want that reprint to take about half a second, so it's noticeable without lagging behind the page's 250 ms fade.
27. As a visitor toggling quickly back and forth, I want the reprint to restart from the new direction without glitching, so fast clicks never leave the photo half-printed.
28. As a visitor navigating between pages, I want the photo not to replay the reprint when a page loads, so the effect only answers my own toggle.
29. As a visitor with "reduce motion" on, I want the photo to swap instantly when I toggle, so nothing animates against my preference.

### Accessibility, mobile and performance
30. As a screen-reader user, I want the photo announced once with a meaningful description, and the decorative duplicates, tape and textures hidden.
31. As a screen-reader user, I want the section exposed as a region named "Sobre mí", so I can jump to it.
32. As a phone visitor, I want the sheet and print to stack in one column, so nothing gets cramped.
33. As a phone visitor, I want the tilted sheet, the overhanging print and the tape never to cause sideways scrolling.
34. As a visitor on a slow connection, I want the photo to be a small, compressed image, so the section doesn't slow down the home page.
35. As a visitor, I want the reprint to stay smooth, so toggling the theme never drops frames on the photo.

### Author
36. As the author, I want the about copy to live with the rest of the site's personal copy, so I can edit it in one place.
37. As the author, I want the section to use only existing site tokens and fonts, so it stays consistent with the design system.
38. As the author, I want no leftover prototype code or dev-only switcher in the repo.

### The pile
39. As a visitor, I want to see that the about note sits on a pile of other notes, so I know there's more to read.
40. As a visitor, I want each note underneath to show its label on its visible edge, so I can tell what's in the pile without shuffling.
41. As a visitor, I want a counter ("1 / 6"), so I know where I am in the pile and how many notes there are.
42. As a visitor, I want to click the top note or a "next" button to put it under the pile and bring up the next one.
43. As a keyboard user, I want → and ← to move to the next and previous note when the deck has focus, and visible focus on the controls.
44. As a phone visitor, I want to swipe the top note sideways to shuffle, without breaking vertical page scroll.
45. As a visitor, I want the pile to wrap around (after the last note comes the first), so I never hit a dead end.
46. As a visitor, I want the shuffle to feel like moving paper (slide off, tuck under) and to take about a third of a second.
47. As a visitor clicking fast, I want every click to count and the pile never to end up in a broken pose.
48. As a visitor with "reduce motion" on, I want the notes to reorder instantly.
49. As a visitor, I want the section not to jump in height when I shuffle, even though the notes have different lengths.
50. As a visitor, I want each note's paper to suit what's on it (receipt for the job list, graph paper for the stack, postcard for contact), so the pile feels collected, not templated.
51. As a night-mode visitor, I want every kind of paper to have a night version, so no note glares on the dark page.
52. As a reader in either theme, I want text on every note to pass WCAG AA contrast.
53. As a screen-reader user, I want to read the whole pile in order without operating the deck, so the content isn't hidden behind an interaction.
54. As a visitor without JavaScript, I want the notes laid out one after another, so I can still read all of them.
55. As a search engine or recruiter skimming the source, I want all the notes' text in the HTML.

### Note content
56. As a recruiter, I want a note on the author's current role with concrete outcomes, so I see what they do now and the impact.
57. As a recruiter, I want a dated list of every past job and client, so I can read the career at a glance.
58. As a hiring engineer, I want the stack grouped by area, with the most-used tools marked, so I can see depth, not just a keyword list.
59. As a team lead, I want a short note on how the author works with others (mentoring, testing culture, product and architecture), so I can picture them on my team.
60. As a visitor who wants to get in touch, I want a note with location, languages and an email link.
61. As the author, I want the notes' copy in the site config, so I can update my career without touching the component.

## Implementation decisions

### Placement and content
- A new **About** component, rendered on the home page directly after the hero and before the (currently disabled) latest posts. It is always shown and not tied to `BLOG_ENABLED`.
- The section is a `section` named "Sobre mí" (via `aria-label`; the notes rotate, so it can't be labelled by the top note's heading). It contains the pile; each note is an `article` labelled by its own heading. Copy of note 1:
  - Label: "Sobre mí · Córdoba, 2026"
  - Heading: "Hola, soy Alexis."
  - Quote: "Hago software que otra persona pueda leer mañana sin odiarme."
  - Bio: "Más de siete años entre frontend y backend, para aviación, telecomunicaciones y salud. Hoy diseño skills para agentes de IA y los guardrails que hacen que ese código se pueda mergear tranquilo."
- Move the copy of all six notes into the site config next to `SITE.bio` (for example an `ABOUT_NOTES` array), so the author edits personal copy in one place. The postcard's email comes from the existing `CONTACT.email`.
- Typography uses the existing classes: mono label, `text-h1` heading, `text-quote` quote, `text-body` bio.
- Everything under "### Sheet", "### The photo asset" and "### Print" below describes **note 1**. The rest of the pile is under "### The pile".

### The photo asset
- The source photo was a JPEG with a solid black background. Its background has been removed and it's saved as a transparent WebP at 720 × 1198 (`/about/alexis-cutout.webp`, ~80 KB) in the static assets folder. Use it as is.
- Alt text: "Alexis con gorra y buzo claro, brazos cruzados". The light print's image carries the alt text. Every duplicate image is `alt=""` + `aria-hidden`.

### Sheet
- Desktop: a two-column grid inside the content width (text | 20 rem print column), tilted `rotate(-0.4deg)`, with a soft drop shadow. Faint ruled lines every 32 px, drawn as a repeating background, not with markup.
- Phone (below 48 rem): one column, with the print centred below the text at about 80% width (max 16 rem).
- The section clips horizontal overflow so the tilt and overhang never widen the page.
- Colours are section-scoped custom properties that switch under `[data-theme="dark"]`, so the page's existing theme fade animates them:

  | Token | Day | Night |
  |---|---|---|
  | sheet | `#f6eedf` | `#1a1d4e` (navy card stock) |
  | ink | `#1a1410` | `#fbf3e6` |
  | muted (label) | `#6b5f52` | `#b9b3d6` |
  | quote accent | needs darkening, see below | `#f8b77a` |
  | rule lines | `rgba(84,57,143,.14)` | `rgba(251,243,230,.08)` |

  **The day quote colour from the prototype (`#b2548a`) is 4.02:1 on the sheet and fails AA** for 22 px text. Pick a darker shade from the same hue that reaches ≥ 4.5:1. The other five pairs pass (5.4–15.8:1).

### Print: structure
- The print is a 3:4 box, tilted `rotate(2.5deg)`, overlapping the top of the sheet (about −4 rem top margin on desktop).
- It contains **two stacked copies** of the print: day and night. Each copy is a sky layer (the hero's `HERO_SKY` art via the existing `toBackground` helper) plus the figure image (left 9%, top 6%, width 82% of the box). A shared texture layer on top holds the paper fibres (multiply) and the existing `Grain` component.
- **Each copy pins its own palette.** The sky uses the `--g*` variables, which normally follow the theme. To make both prints exist at once during the reprint, each copy redefines `--g-deep … --g5` locally: the day values on the day copy, the night values on the night copy (the same values as in the global theme).
- The night copy is `opacity: 0` by default and `opacity: 1` under `[data-theme="dark"]`. This CSS is the at-rest state and the first-paint state, with no JS needed.
- The cut shape is a `clip-path` polygon on the print box, and the shadow is a `drop-shadow` on its parent so it follows the clipped shape.
- **Crop (round-3 winner):** three slightly off-square scissor edges and a torn bottom. The torn edge is a polygon from a fixed-seed pseudo-random sequence, so builds are deterministic. Decision-rich part from the prototype:

  ```ts
  // Deterministic: the same edge on every build.
  let seed = 11;
  const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const torn: string[] = [];
  for (let x = 99.4; x >= 0.6; x -= 3.2) torn.push(`${x.toFixed(1)}% ${(93 + rand() * 4).toFixed(2)}%`);
  const clip = `polygon(0.8% 1%, 99% 0, 99.4% 92%, ${torn.join(', ')}, 0.6% 94%)`;
  ```

- Two masking-tape strips (`rgba(248,183,122,.6)`, slightly ragged ends via `clip-path`): top-left at about −38° and bottom-right at about −32°. Both overhang the print's edge.

### Print: inks
- Each copy is filtered by an inline SVG filter: desaturate, then a `feComponentTransfer` table that maps luminance onto the theme's inks, then `contrast(1.08)`. Values from the prototype:

  ```xml
  <!-- Day: --g-deep → --g3 → paper cream -->
  <feFuncR type="table" tableValues="0.118 0.937 0.984" />
  <feFuncG type="table" tableValues="0.133 0.541 0.953" />
  <feFuncB type="table" tableValues="0.400 0.408 0.902" />
  <!-- Night: #0e1138 → #6a2a5e → #e0603f → warm cream -->
  <feFuncR type="table" tableValues="0.055 0.416 0.878 1.000" />
  <feFuncG type="table" tableValues="0.067 0.165 0.376 0.851" />
  <feFuncB type="table" tableValues="0.220 0.369 0.247 0.659" />
  ```

- Fibre opacity: about 0.55 by day and 0.3 at night.

### Reprint on theme toggle (grain dissolve)
- A client script watches `<html data-theme>`. It runs the reprint **only for user toggles**: when the theme attribute changes while the toggle's `data-theme-fading` flag is set. ClientRouter swaps reapply the theme without that flag and must not animate.
- The reprint animates the **night copy** with a noise-threshold mask in an SVG filter: `alpha = SLOPE · noise + offset`. Each frame moves the offset from "all hidden" to "all shown" (or back, toward day) with an ease-in-out. During the animation the night copy is forced to `opacity: 1` with filter `<night inks> contrast(1.08) url(#dissolve)`. Afterwards the inline styles are removed, so the CSS at-rest state takes over again. Constants from the prototype:

  ```ts
  const DURATION = 450; // ms. The page fade is 250 ms; the reprint finishing a little later reads as deliberate.
  const SLOPE = 14;
  // fractalNoise (baseFrequency 0.55, 2 octaves) spans roughly 0.15–0.85:
  const OFFSET_HIDDEN = -SLOPE * 0.88;
  const OFFSET_SHOWN = 1 - SLOPE * 0.12;
  ```

- A new toggle mid-reprint cancels the running frame loop and starts from the new direction.
- With `prefers-reduced-motion: reduce`, there's no animation: clear the inline styles and let the CSS state swap instantly.
- JS drives the animation on purpose, not CSS transitions. During a toggle, the theme fade rule sets `transition: … !important` on every element, which would override an opacity or filter transition on the print.
- The animation is driven by `requestAnimationFrame`, not the Web Animations API, so it never appears in `document.getAnimations()`. If the motion test that counts running animations needs to cover the reprint, expose a test hook (for example a `data-reprinting` attribute on the print while it runs).

### The pile

#### Structure
- All six notes are stacked in one grid cell (`grid-area: 1 / 1`), so the deck is as tall as its tallest note and shuffling never changes the section's height. Add bottom padding for the notes peeking out.
- The pile order is state held by a small client script; each note gets a depth (`data-depth="0"` for the top note, 1, 2, …). CSS maps depth to a pose. Only depths 0–3 are visible; deeper notes sit exactly under depth 3.

  | Depth | Pose (starting values) |
  |---|---|
  | 0 | the note's own tilt (note 1: −0.4°), no offset |
  | 1 | `translate(0.75rem, 1.25rem) rotate(1.6deg)` |
  | 2 | `translate(-0.75rem, 2.5rem) rotate(-2.2deg)` |
  | 3+ | `translate(0.5rem, 3.5rem) rotate(1deg)` |

- Each note carries an **edge label**: its mono label on a small tab on the bottom edge, which is the part that shows when the note is under the pile. On the top note the tab is hidden.
- The print on note 1 overhangs its sheet; when note 1 is under the pile, the print stays with it (it's part of the note) and is covered by the notes above it.

#### Navigation
- Controls below the pile: "anterior" and "siguiente" buttons (`aria-label` "Nota anterior" / "Siguiente nota") and a mono counter "n / 6".
- **Next:** the top note goes to the bottom of the pile; every other note moves up one depth. **Previous:** the bottom note comes to the top. Both wrap around.
- Triggers for next: the "siguiente" button, a click on the top note (anywhere except a link or button inside it), → while focus is inside the deck, and a horizontal swipe on touch (past about 60 px, or a fast flick). The deck uses `touch-action: pan-y` so vertical scrolling still works. ← and the "anterior" button go back.
- **Shuffle motion (next):** the top note slides off to the right and tilts (about `translateX(110%) rotate(6deg)`), then is placed at the bottom depth and slides back into its pile pose underneath. Notes moving up a depth transition their pose at the same time. About 350 ms in total, ease-out. Previous plays it in reverse: the bottom note slides out and lands on top.
- **Fast clicks:** a new trigger during a shuffle finishes the current one instantly (jump to its end pose) and starts the next, so every click counts and no note is left mid-pose.
- **Reduced motion:** no slide; depths change instantly. Must pass `motion.spec.ts`.
- The theme reprint (below) runs only on note 1's print, whatever its depth. The other notes just follow the page's 250 ms theme fade.

#### Accessibility and fallbacks
- All six notes stay in the accessibility tree in **content order** (1 → 6, not pile order), so a screen-reader user reads the whole pile without operating it. The deck controls are for sighted keyboard and pointer users.
- Links inside notes that aren't on top (the postcard's email) get `tabindex="-1"`, so Tab only reaches the top note's links and the deck controls.
- The counter is a polite live region ("Nota 3 de 6: Recorrido").
- **No JavaScript:** the pile CSS needs the script to be useful, so a `<noscript><style>` rule unstacks the deck: notes laid out one after another, each slightly tilted, controls hidden. The default (JS) render is the pile, so there's no layout flash on load.
- Mobile: same deck at full content width. Note 1 keeps its one-column layout; the other notes are designed to read at 20 rem.

#### Papers and colours
Each paper has a day and a night version, as section-scoped custom properties under `[data-theme="dark"]`, like the sheet. The values below are **starting points**; every text pair must pass AA (`contrast.spec.ts` enforces it), so adjust them if they don't.

| Note | Paper detail | Day | Night |
|---|---|---|---|
| 2 Index card | Blank top band with one red rule, faint blue rules below | `#fbf8f1`, red rule `rgba(196,72,72,.5)` | `#22254f`, rule `rgba(248,183,122,.35)` |
| 3 Receipt | Narrow (about 18 rem), mono text, zig-zag torn top and bottom edges via `clip-path`, dotted leaders between date and job | `#fffdf8` | `#2a2340` |
| 4 Graph paper | 8 px square grid as a repeating background | `#f3f5ef`, grid `rgba(30,34,102,.12)` | `#182046`, grid `rgba(251,243,230,.07)` |
| 5 Sticky note | Square, a slightly curled corner shadow, stuck with nothing (no tape) | `#f9c98f` | `#6a2a5e` (plum) |
| 6 Postcard | Landscape, split by a vertical rule (message left, address lines right), a stamp top right | `#efe4cf` | `#1f1b3f` |

- Text on every note uses the sheet's ink tokens (dark ink by day, cream by night) unless a note needs its own.
- The **stamp** on the postcard is a small square of the hero sky (`HERO_SKY` via `toBackground`) with a perforated edge (`mask` with radial dots) and a postmark ring in ink. It follows the theme with the page fade; no reprint.
- Paper fibres and the `Grain` overlay apply to every note, at lower strength than the print, so text stays crisp.
- No glass and no rounded corners beyond what the paper needs (the sticky note's curl).

#### Note copy (Spanish)
Source: the author's CV. Keep it in the site config as listed.

**Note 2 — index card**
- Edge label: "Ahora"
- Label: "Ahora · oct 2025 — hoy"
- Heading: "Sr. UI Engineer en Forté Group"
- Items:
  - "Diseño skills de Claude Code que codifican nuestra librería de componentes y las convenciones del monorepo. Las usan más de tres equipos."
  - "Armé los guardrails del código asistido por IA: TypeScript estricto, reglas de ESLint propias y checks de CI."
  - "Triplicamos los MRs mergeados sin subir los defectos ni las regresiones."
  - "Me ocupo de la librería de componentes compartida y del monorepo en Turborepo."
- Footer line (mono): "Turborepo · Next.js · Claude Code · shadcn · Playwright"

**Note 3 — receipt**
- Edge label: "Recorrido"
- Heading: "Recorrido"
- Lines (date · client · what), newest first:

  | Dates | Client | What |
  |---|---|---|
  | oct 2025 — hoy | Forté Group | Sr. UI Engineer |
  | mar — oct 2025 | Darwoft | Herramientas de analítica para salud |
  | 2024 — 2025 | Globant · aerolínea | Librerías compartidas entre equipos |
  | 2023 — 2024 | Globant · Sportian | Microfrontends, referente de frontend |
  | 2022 — 2023 | Globant · Telecom | App de autogestión, tests E2E con Cypress |
  | 2021 — 2022 | Globant · Disney / Marvel / NatGeo | Herramientas internas |
  | 2020 — 2021 | Globant · LATAM | Asistente virtual en GCP |
  | 2019 — 2020 | Globant · Southwest | Reservas y pagos |

- Total line: "TOTAL ······ 7+ años"
- The 2024–2025 airline stays unnamed ("aerolínea"), as in the CV.
- Markup: a description list or a table, not divs, so it reads as a list.

**Note 4 — graph paper**
- Edge label: "Herramientas"
- Heading: "Herramientas"
- Groups. A tick ✓ marks the tools the author uses today (confirmed by the author); ticked tools come first in their group:
  - Frontend: Next.js ✓, TypeScript ✓, React, Tailwind, Vite, Webpack, SASS
  - Backend: Node.js, Nest.js, Express, REST y GraphQL, Kotlin, Java, Spring Boot
  - Testing: Vitest ✓, Playwright ✓, React Testing Library, Jest, Cypress, Pact
  - Cloud y CI: GitLab CI ✓, GitHub Actions, AWS, GCP, Terraform
  - IA: Claude Code ✓, Cursor, skills para agentes
- Six ticks in total. The backend group has none; that's intended, it reads as past experience.
- The ticks are a visual mark plus visually hidden text ("de uso diario"), not just a glyph.

**Note 5 — sticky note**
- Edge label: "Cómo trabajo"
- Heading: "Cómo trabajo"
- Lines (four at most, handwritten feel through spacing, not a script font):
  - "Acompaño a devs junior y semi-senior."
  - "Empujo una cultura de testing en el equipo."
  - "Me meto en las charlas de producto y arquitectura."
  - "Hago de puente entre producto e ingeniería."

**Note 6 — postcard**
- Edge label: "Hablemos"
- Heading: "Hablemos"
- Message side: "Córdoba, Argentina · remoto" / "Español nativo · inglés avanzado"
- Address side: the email from `CONTACT.email` as a `mailto:` link. **No phone number** on the site.

## Testing decisions

- **One seam: the Playwright suite against the built home page (`/`).** These are behaviour tests on the real page, on both the desktop and mobile projects. No unit tests for the filter or dissolve maths.
- Good tests check what a visitor can observe (roles, names, visibility, computed styles of the visible layer, layout width), not class names or how the script is wired.
- New about-section tests (prior art: `hero.spec.ts` for a region by name and texture sampling, `theme.spec.ts` for toggling and `expectTheme`, `motion.spec.ts` for reduced motion):
  - The home page has a region named "Sobre mí" containing six articles in content order; the first is named "Hola, soy Alexis." with the label, quote and bio, and there is exactly one accessible image with the expected alt text.
  - In day mode the night print is not visible (opacity 0); in night mode it is (opacity 1). Check both after first load with an emulated colour scheme (no flash) and after toggling.
  - Toggling the theme starts a reprint (the test hook, or the night copy's computed filter, includes the dissolve) and ends it within about 1 s, leaving no inline style on the print copies.
  - Toggling twice quickly ends in the correct final state for the last toggle.
  - With `reducedMotion: 'reduce'`, toggling swaps the print with no reprint running.
  - Navigating away and back (ClientRouter) does not start a reprint.
  - The print has grain: sample its texture like the hero test does.
- New pile tests:
  - On load, note 1 is on top and the counter reads "1 / 6".
  - "Siguiente nota" brings note 2 to the top (it's the topmost element at the deck's centre, via `elementFromPoint`) and the counter reads "2 / 6"; six presses come back to note 1. "Nota anterior" from note 1 goes to note 6.
  - → and ← with focus in the deck do the same.
  - Clicking the top note shuffles; clicking the postcard's email link when it's on top does not.
  - On the mobile project, a horizontal swipe shuffles and a vertical drag scrolls the page instead.
  - Clicking "siguiente" five times quickly ends with note 6 on top and every note at rest (no inline transform left mid-shuffle).
  - The section's height is the same before and after each shuffle.
  - Only the top note's links are reachable with Tab.
  - With JavaScript disabled, all six notes are visible one after another and the controls are hidden.
  - The receipt lists all eight jobs; the postcard has a `mailto:` link and no phone number.
- Existing suites that must keep passing and now cover the section:
  - `contrast.spec.ts`: all text on all six notes passes AA in both themes. This forces the darker day quote colour, and checks the starting colours of the other papers. Notes under the pile may need to be brought to the top before sampling.
  - `motion.spec.ts`: no transitions or animations with reduced motion, including the shuffle.
  - `focus.spec.ts`: the deck controls have visible focus.
  - `paper.spec.ts`: no glass (no `backdrop-filter`), and no sideways scrolling on mobile despite the tilt and overhang.
  - `screenshots.spec.ts`: regenerate the home screenshots (day/night × desktop/mobile) for human review.

## Out of scope

- A separate `/about` page. The section lives on the home page only.
- Changing the hero, navbar, footer or the theme toggle itself.
- More photos, a gallery, or switching photos on hover.
- Turning on the blog or changing the latest-posts section.
- Variant switchers or other ways to choose between the prototype options. The decisions below are final.
- Other transitions (plain cross-fade, blur and grain, wet-ink ripple) and the other crops ("recorte simple", "rompe el marco").
- Other ways through the pile: fanning the notes out on scroll, or spreading them all out as a collage.
- A downloadable PDF résumé, or the phone number from the CV.
- Linking notes to case studies or blog posts.

## Further notes

- **How we got here (prototype verdicts):**
  1. Layout: the sticker-on-a-ruled-sheet layout beat the riso arch and the zine photocopy. The arch's duotone filter was kept, without the arch.
  2. Night sheet: navy card stock, rather than a light sheet that glares or an inverted print.
  3. Transition: the grain dissolve beat a plain fade, blur and grain, and dissolve plus ripple. It felt a bit slow at 650 ms, so it's 450 ms.
  4. Crop: a hand-cut piece of a rectangular print with the sky behind the figure. "Cortado y rasgado" (cut and torn) beat the plain off-square cut and the head breaking out of the frame.
  5. Pile (discussion, no prototype): the about note became the top of a pile of six notes with content from the CV. A shuffle deck beat fanning out on scroll and a spread-out collage. The six notes and Spanish copy were approved as proposed.
- **Risks the pile design answers:** recruiters skim and may never shuffle, so every note's label shows on its edge, the counter says how many there are, and all text is in the HTML and readable by screen readers in order.
- **Tunables for the pile:** shuffle duration, depth poses, swipe threshold, paper colours.
- **If six is too many:** merge note 4 (stack) into note 2 (current role) as its footer line.
- **Tunables, if the result needs adjusting:** reprint duration (try 350 ms if 450 still feels slow), noise frequency (grain size of the reprint), sheet tilt, print tilt.
- **Known visual nit:** in day mode, the warm bottom of the sky is close to the sweater's tone, so the arms blend into the background a little. If it bothers the author, darken the sky slightly inside the print only (for example a lower glow opacity). It's clearer at night.
- The ruled lines rendered as dashes in one automated browser preview. That looked like a rendering artefact of the rotated layer, but check it in a real browser.
