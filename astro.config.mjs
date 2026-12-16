// @ts-check
import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://buildingsupplyguy.com',
  trailingSlash: 'ignore',
  // Keep quotes and dashes exactly as written in posts
  markdown: { smartypants: false },
});
