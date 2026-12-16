import type { APIRoute } from 'astro';
import { getPosts } from '../lib/posts';

const PAGES = ['', 'about', 'resources', 'media', 'insider', 'disclaimers', 'privacy-policy', 'terms-conditions'];

export const GET: APIRoute = async ({ site }) => {
  const base = (site?.toString() ?? 'https://buildingsupplyguy.com/').replace(/\/$/, '');
  const posts = await getPosts();
  const urls = [
    ...PAGES.map((p) => `${base}/${p}`.replace(/\/$/, '') || base),
    ...posts.map((p) => `${base}/${p.id}`),
  ];
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${u}</loc></url>`).join('\n')}
</urlset>`;
  return new Response(xml, { headers: { 'Content-Type': 'application/xml' } });
};
