// @ts-check
import { defineConfig } from 'astro/config';

import react from '@astrojs/react';
import tailwindcss from '@tailwindcss/vite';

import mdx from '@astrojs/mdx';

import { remarkReadingTime } from './src/lib/remark-reading-time.mjs';

// https://astro.build/config
export default defineConfig({
  integrations: [react(), mdx()],

  markdown: {
    remarkPlugins: [remarkReadingTime]
  },

  vite: {
    plugins: [tailwindcss()]
  }
});