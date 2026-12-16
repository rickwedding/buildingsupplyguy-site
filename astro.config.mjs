// @ts-check
import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://buildingsupplyguy.com',
  // Page addresses have no trailing slash (e.g. /about), matching what Google already knows
  trailingSlash: 'never',
  build: { format: 'file' },
  // Keep quotes and dashes exactly as written in posts
  markdown: { smartypants: false },
});
