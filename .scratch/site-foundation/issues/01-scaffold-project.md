Type: task
Status: resolved

## Question

Get the Astro project (`alexis-portbrain`, a freshly generated Astro ^7.0.7 with no React or Tailwind yet) ready with strict TypeScript, Tailwind and the React integration, running with `astro dev --background` with no errors.

Includes:

- Add the React integration (`astro add react` or the Astro 7 equivalent).
- Add Tailwind. In Astro 7 that's the Vite plugin `@tailwindcss/vite`, not the old `@astrojs/tailwind` integration.
- Confirm or set `tsconfig.json` to strict mode.
- Check that the dev server starts cleanly and that a test React component hydrates correctly, then delete the test.

## Answer

Done with `npx astro add react tailwind --yes`. It used pnpm correctly: `node_modules/.pnpm` and `pnpm-lock.yaml` were updated, and no stray `package-lock.json` was created.

- `@astrojs/react` + `react`/`react-dom` installed; `astro.config.mjs` has `integrations: [react()]`.
- Tailwind through the Vite plugin (`@tailwindcss/vite`, not the old integration): `vite: { plugins: [tailwindcss()] }`. This created `src/styles/global.css` (with `@import "tailwindcss"`), which is imported in `src/layouts/Layout.astro`.
- `tsconfig.json`: `astro add` added `jsx: "react-jsx"` / `jsxImportSource: "react"` on top of the existing `extends: "astro/tsconfigs/strict"`. Still strict.
- Hydration check: a temporary React component with state (`client:load`) was mounted in `src/pages/index.astro`. The served HTML had the `astro-island`, and both the component and the React renderer returned 200 through Vite. The test component was deleted afterwards.
- The dev server (`pnpm exec astro dev --background`) starts cleanly with no errors, and `/` returns 200. The `astro` command isn't on the global PATH, so run it through `pnpm exec`/`pnpm run`, not directly.
