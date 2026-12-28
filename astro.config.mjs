// @ts-check
import { defineConfig, fontProviders } from 'astro/config';

import tailwindcss from '@tailwindcss/vite';

import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';

import { remarkReadingTime } from './src/lib/remark-reading-time.mjs';
import { BLOG_ENABLED, OG_CARD } from './src/site.config.ts';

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

/**
 * Serves the link preview card's page (src/og/OgCard.astro) under `astro dev` only, so
 * scripts/render-og-card.ts can screenshot it. Builds never see the route.
 * @type {import('astro').AstroIntegration}
 */
const ogCardPage = {
  name: 'og-card-page',
  hooks: {
    'astro:config:setup': ({ command, injectRoute }) => {
      if (command === 'dev') injectRoute({ pattern: OG_CARD.devPath, entrypoint: './src/og/OgCard.astro' });
    }
  }
};

/**
 * With the blog off, /blog is only a redirect home, so the sitemap leaves it out. The integration
 * itself skips /404.
 * @param {string} page
 */
const inSitemap = (page) => BLOG_ENABLED || !/^\/blog(\/|$)/.test(new URL(page).pathname);

export default defineConfig({
  // Makes og URLs absolute (Layout.astro) and the sitemap's too. public/robots.txt repeats the domain.
  site: 'https://alexisch.dev',

  integrations: [mdx(), sitemap({ filter: inSitemap }), ogCardPage],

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