import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://jekich.github.io',
  base: '/versalo',
  build: { inlineStylesheets: 'always' },
});
