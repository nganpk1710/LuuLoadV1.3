import { defineConfig } from 'vite';
import { resolve } from 'node:path';
import { readFileSync } from 'node:fs';

// <!-- @include name --> → src/partials/name.html (shared header / footer)
export const partials = () => ({
  name: 'partials',
  transformIndexHtml: {
    order: 'pre',
    handler: (html) =>
      html.replace(/<!--\s*@include\s+([\w-]+)\s*-->/g, (_, n) => readFileSync(resolve(__dirname, `src/partials/${n}.html`), 'utf8')),
  },
});

export const pages = {
  index: resolve(__dirname, 'index.html'),
  about: resolve(__dirname, 'about.html'),
  community: resolve(__dirname, 'community.html'),
  contact: resolve(__dirname, 'contact.html'),
};

export default defineConfig({
  base: './',
  plugins: [partials()],
  build: { outDir: 'dist', assetsInlineLimit: 0, rollupOptions: { input: pages } },
});
