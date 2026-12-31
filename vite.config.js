import { resolve } from 'node:path';
import { defineConfig } from 'vite';

export default defineConfig({
  base: './',
  build: {
    rolldownOptions: {
      input: {
        main: resolve(import.meta.dirname, 'index.html'),
        privacy: resolve(import.meta.dirname, 'datenschutz.html'),
        confirmation: resolve(import.meta.dirname, 'bestaetigung.html'),
        imprint: resolve(import.meta.dirname, 'impressum.html'),
      },
    },
  },
});
