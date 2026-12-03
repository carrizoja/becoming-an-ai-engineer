import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import react from '@astrojs/react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  output: 'static',
  cacheDir: process.env.ASTRO_CACHE_DIR ?? './.astro',
  integrations: [mdx(), react()],
  vite: {
    plugins: [tailwindcss()],
  },
});
