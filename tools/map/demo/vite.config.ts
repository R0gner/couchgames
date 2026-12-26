import { defineConfig } from 'vite';

export default defineConfig({
  root: import.meta.dirname, cacheDir: '../../../node_modules/.vite-map', server: { port: 5220, strictPort: true },
  oxc: { jsx: { runtime: 'automatic', importSource: 'preact' } },
});
