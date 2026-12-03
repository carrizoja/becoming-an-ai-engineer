import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import react from '@astrojs/react';
import tailwindcss from '@tailwindcss/vite';
import rehypeBaseLinks from './src/lib/rehype-base-links.mjs';

const base = process.env.BASE_PATH ?? '/';

export default defineConfig({
  output: 'static',
  // GitHub Pages project sites live under /<repo>/; local builds and tests use /.
  site: process.env.SITE_URL,
  base,
  outDir: process.env.ASTRO_OUT_DIR ?? './dist',
  i18n: {
    defaultLocale: 'en',
    locales: ['en', 'es'],
    routing: {
      prefixDefaultLocale: false,
    },
  },
  markdown: {
    rehypePlugins: [[rehypeBaseLinks, { base }]],
  },
  integrations: [mdx(), react()],
  vite: {
    plugins: [tailwindcss()],
  },
});
