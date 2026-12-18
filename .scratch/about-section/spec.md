Type: spec
Labels: ready-for-agent
Status: ready
Prototype: three rounds on `/` behind a dev-only variant switcher (deleted). The verdicts are recorded below.

# About section — a hand-cut print on a ruled sheet

## Problem

The home page says who the author is (name, role, a two-line bio in the hero), but nothing more. A visitor who scrolls past the hero hits the footer. There's no face, nothing personal, and no reason to trust there's a real person behind the site.

The author has a portrait they want to show. A plain photo would clash with the site, though. Everything else is "paper & arches": warm paper, grainy sky gradients, square corners, no glass. A raw phone photo with a black background would look pasted in.

## Solution

An **about section** right under the hero, built like an object on a desk:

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
31. As a screen-reader user, I want the section exposed as a region named by its heading, so I can jump to it.
32. As a phone visitor, I want the sheet and print to stack in one column, so nothing gets cramped.
33. As a phone visitor, I want the tilted sheet, the overhanging print and the tape never to cause sideways scrolling.
34. As a visitor on a slow connection, I want the photo to be a small, compressed image, so the section doesn't slow down the home page.
35. As a visitor, I want the reprint to stay smooth, so toggling the theme never drops frames on the photo.

### Author
36. As the author, I want the about copy to live with the rest of the site's personal copy, so I can edit it in one place.
37. As the author, I want the section to use only existing site tokens and fonts, so it stays consistent with the design system.
38. As the author, I want no leftover prototype code or dev-only switcher in the repo.

## Implementation decisions

### Placement and content
- A new **About** component, rendered on the home page directly after the hero and before the (currently disabled) latest posts. It is always shown and not tied to `BLOG_ENABLED`.
- The section is a `section` labelled by its heading. Copy:
  - Label: "Sobre mí · Córdoba, 2026"
  - Heading: "Hola, soy Alexis."
  - Quote: "Hago software que otra persona pueda leer mañana sin odiarme."
  - Bio: "Más de siete años entre frontend y backend, para aviación, telecomunicaciones y salud. Hoy diseño skills para agentes de IA y los guardrails que hacen que ese código se pueda mergear tranquilo."
- Move the copy into the site config next to `SITE.bio`, so the author edits personal copy in one place.
- Typography uses the existing classes: mono label, `text-h1` heading, `text-quote` quote, `text-body` bio.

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

## Testing decisions

- **One seam: the Playwright suite against the built home page (`/`).** These are behaviour tests on the real page, on both the desktop and mobile projects. No unit tests for the filter or dissolve maths.
- Good tests check what a visitor can observe (roles, names, visibility, computed styles of the visible layer, layout width), not class names or how the script is wired.
- New about-section tests (prior art: `hero.spec.ts` for a region by name and texture sampling, `theme.spec.ts` for toggling and `expectTheme`, `motion.spec.ts` for reduced motion):
  - The home page has a region named "Hola, soy Alexis." with the label, quote and bio, and exactly one accessible image with the expected alt text.
  - In day mode the night print is not visible (opacity 0); in night mode it is (opacity 1). Check both after first load with an emulated colour scheme (no flash) and after toggling.
  - Toggling the theme starts a reprint (the test hook, or the night copy's computed filter, includes the dissolve) and ends it within about 1 s, leaving no inline style on the print copies.
  - Toggling twice quickly ends in the correct final state for the last toggle.
  - With `reducedMotion: 'reduce'`, toggling swaps the print with no reprint running.
  - Navigating away and back (ClientRouter) does not start a reprint.
  - The print has grain: sample its texture like the hero test does.
- Existing suites that must keep passing and now cover the section:
  - `contrast.spec.ts`: all sheet text passes AA in both themes. This forces the darker day quote colour.
  - `motion.spec.ts`: no transitions or animations with reduced motion.
  - `paper.spec.ts`: no glass (no `backdrop-filter`), and no sideways scrolling on mobile despite the tilt and overhang.
  - `screenshots.spec.ts`: regenerate the home screenshots (day/night × desktop/mobile) for human review.

## Out of scope

- A separate `/about` page. The section lives on the home page only.
- Changing the hero, navbar, footer or the theme toggle itself.
- More photos, a gallery, or switching photos on hover.
- Turning on the blog or changing the latest-posts section.
- Variant switchers or other ways to choose between the prototype options. The decisions below are final.
- Other transitions (plain cross-fade, blur and grain, wet-ink ripple) and the other crops ("recorte simple", "rompe el marco").

## Further notes

- **How we got here (prototype verdicts):**
  1. Layout: the sticker-on-a-ruled-sheet layout beat the riso arch and the zine photocopy. The arch's duotone filter was kept, without the arch.
  2. Night sheet: navy card stock, rather than a light sheet that glares or an inverted print.
  3. Transition: the grain dissolve beat a plain fade, blur and grain, and dissolve plus ripple. It felt a bit slow at 650 ms, so it's 450 ms.
  4. Crop: a hand-cut piece of a rectangular print with the sky behind the figure. "Cortado y rasgado" (cut and torn) beat the plain off-square cut and the head breaking out of the frame.
- **Tunables, if the result needs adjusting:** reprint duration (try 350 ms if 450 still feels slow), noise frequency (grain size of the reprint), sheet tilt, print tilt.
- **Known visual nit:** in day mode, the warm bottom of the sky is close to the sweater's tone, so the arms blend into the background a little. If it bothers the author, darken the sky slightly inside the print only (for example a lower glow opacity). It's clearer at night.
- The ruled lines rendered as dashes in one automated browser preview. That looked like a rendering artefact of the rotated layer, but check it in a real browser.
