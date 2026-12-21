import { defineConfig } from 'vite';

export default defineConfig({
  base: '/finance-tracker/',
  build: {
    outDir: 'dist'
  },
  test: {
    environment: 'jsdom'
  }
});
