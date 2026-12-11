import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import tailwindcss from '@tailwindcss/postcss';
import localProducts from './api/local-products.js';

export default defineConfig({
  base: './',
  plugins: [localProducts()],
  css: { postcss: { plugins: [tailwindcss()] } },
  build: {
    rollupOptions: {
      input: {
        storefront: fileURLToPath(new URL('./index.html', import.meta.url)),
        admin: fileURLToPath(new URL('./admin.html', import.meta.url)),
      },
    },
  },
});
