import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { content } from './src/content';

export default defineConfig({
  server: {
    port: 3000,
    host: '0.0.0.0',
  },
  plugins: [
    react(),
    tailwindcss(),
    {
      // Keeps the page title in src/content with the rest of the copy.
      name: 'site-title',
      transformIndexHtml: (html) => html.replace('%SITE_TITLE%', content.meta.title),
    },
  ],
});
