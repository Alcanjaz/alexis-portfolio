// @ts-check
import { defineConfig, fontProviders } from 'astro/config';

import react from '@astrojs/react';
import tailwindcss from '@tailwindcss/vite';

import mdx from '@astrojs/mdx';

import { remarkReadingTime } from './src/lib/remark-reading-time.mjs';

const fontsource = fontProviders.fontsource();

/**
 * @param {string} name
 * @param {`--${string}`} cssVariable
 * @param {string[]} fallbacks
 */
const fontsourceFamily = (name, cssVariable, fallbacks) => ({
  provider: fontsource,
  name,
  cssVariable,
  fallbacks,
  subsets: /** @type {[string, ...string[]]} */ (['latin', 'latin-ext'])
});

export default defineConfig({
  integrations: [react(), mdx()],

  // Downloaded from Fontsource at build time and self-hosted under /_astro/fonts, with metric-matched
  // fallbacks. Layout.astro preloads only Trocchi's latin subset.
  fonts: [
    { ...fontsourceFamily('Trocchi', '--font-display', ['serif']), weights: [400], styles: ['normal'] },
    // Two entries for one family, merged by Astro: 400 in both styles, 600 upright only (no 600 italic).
    { ...fontsourceFamily('Lora', '--font-body', ['serif']), weights: [400], styles: ['normal', 'italic'] },
    { ...fontsourceFamily('Lora', '--font-body', ['serif']), weights: [600], styles: ['normal'] },
    { ...fontsourceFamily('IBM Plex Mono', '--font-mono', ['ui-monospace', 'monospace']), weights: [400, 500], styles: ['normal'] }
  ],

  markdown: {
    remarkPlugins: [remarkReadingTime]
  },

  vite: {
    plugins: [tailwindcss()]
  }
});