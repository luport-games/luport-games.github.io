import { defineConfig } from 'astro/config';

// OVERVIEW_OUT_DIR lets the tests build next to dist/.
export default defineConfig({
  site: 'https://games.luport.de',
  trailingSlash: 'always',
  build: { format: 'directory' },
  outDir: process.env.OVERVIEW_OUT_DIR ?? 'dist',
  i18n: { defaultLocale: 'en', locales: ['en', 'de'], routing: { prefixDefaultLocale: false } },
});
