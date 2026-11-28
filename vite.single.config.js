// Offline build: one self-contained HTML per page (PAGE=about npx vite build -c vite.single.config.js)
import { defineConfig } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';
import { partials, pages } from './vite.config.js';
const page = process.env.PAGE || 'index';
export default defineConfig({
  base: './',
  plugins: [partials(), viteSingleFile()],
  build: { outDir: `dist-single/${page}`, emptyOutDir: true, assetsInlineLimit: 100000000, rollupOptions: { input: pages[page] } },
});
