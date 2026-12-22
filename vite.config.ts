import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { content } from './src/content';

// The published address, without a trailing slash. Share previews need absolute URLs.
const SITE_URL = 'https://my-portfolio-ghazis-projects.vercel.app';

export default defineConfig({
  server: {
    port: 3000,
    host: '0.0.0.0',
  },
  plugins: [
    react(),
    tailwindcss(),
    {
      // Keeps the page's text in src/content with the rest of the copy, and its address here.
      name: 'site-meta',
      transformIndexHtml: (html) =>
        html
          .replaceAll('%SITE_TITLE%', content.meta.title)
          .replaceAll('%SITE_IMAGE_ALT%', content.brand.logoLabel)
          .replaceAll('%SITE_URL%', SITE_URL),
    },
  ],
});
