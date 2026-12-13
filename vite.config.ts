import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { business } from './src/content/business';
import { buildHead } from './src/lib/head';

const BASE = '/memphis-best-soul-food/';

/** Injects title, meta, robots (while unapproved) and JSON-LD from business.ts into index.html at build time. */
function businessHead(): Plugin {
  return {
    name: 'business-head',
    transformIndexHtml(html) {
      return html.replace('<!--HEAD-->', buildHead(business));
    },
  };
}

export default defineConfig({
  base: BASE,
  plugins: [react(), tailwindcss(), businessHead()],
  build: {
    target: 'es2020',
    chunkSizeWarningLimit: 1200,
  },
});
