// @ts-check
import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import writer from './integrations/writer.mjs';

// https://astro.build/config
export default defineConfig({
  // Change this to your real domain once you deploy (used for RSS + sitemap).
  site: 'https://example.com',
  redirects: { '/blog': '/' },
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
