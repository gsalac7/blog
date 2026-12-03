// @ts-check
import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import writer from './integrations/writer.mjs';

// https://astro.build/config
export default defineConfig({
  // Where the site lives: https://gsalac7.github.io/blog
  site: 'https://gsalac7.github.io',
  base: '/blog',
  integrations: [mdx(), sitemap(), writer()],
  vite: {
    plugins: [tailwindcss()],
  },
  markdown: {
    shikiConfig: {
      themes: { light: 'github-light', dark: 'vitesse-dark' },
    },
  },
});
