import type { APIRoute } from 'astro';
import { getPosts } from '../lib/posts';

const PAGES = ['', 'about', 'guides', 'directory', 'directory/join', 'watch', 'watch/deck-designer', 'disclaimers', 'privacy-policy', 'terms-conditions'];

export const GET: APIRoute = async ({ site }) => {
  const base = (site?.toString() ?? 'https://buildingsupplyguy.com/').replace(/\/$/, '');
  const posts = await getPosts();
  const day = (d: Date) => d.toISOString().slice(0, 10);
  const postDay = (p: (typeof posts)[number]) => day(p.data.updated ?? p.data.date);
  const newest = posts.map(postDay).sort().pop();
  // Home and Guides list the posts, so they change when the newest post does. Other pages carry no date.
  const urls: [string, string?][] = [
    ...PAGES.map((p): [string, string?] => [p ? `${base}/${p}` : `${base}/`, p === '' || p === 'guides' ? newest : undefined]),
    ...posts.map((p): [string, string?] => [`${base}/${p.id}`, postDay(p)]),
  ];
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map(([u, d]) => `  <url><loc>${u}</loc>${d ? `<lastmod>${d}</lastmod>` : ''}</url>`).join('\n')}
</urlset>`;
  return new Response(xml, { headers: { 'Content-Type': 'application/xml' } });
};
