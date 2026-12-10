import type { APIRoute } from 'astro';
import { updates } from '../data/updates.mjs';

const pages = [
  { loc: 'https://www.weaddbots.com/', priority: '1.0', changefreq: 'weekly' },
  { loc: 'https://www.weaddbots.com/contact', priority: '0.9', changefreq: 'monthly' },
  { loc: 'https://www.weaddbots.com/events/memphis-ai-meetup', priority: '0.9', changefreq: 'weekly' },
  { loc: 'https://www.weaddbots.com/services', priority: '0.7', changefreq: 'monthly' },
  { loc: 'https://www.weaddbots.com/about', priority: '0.7', changefreq: 'monthly' },
  { loc: 'https://www.weaddbots.com/faq', priority: '0.7', changefreq: 'monthly' },
  { loc: 'https://www.weaddbots.com/newsletter', priority: '0.5', changefreq: 'monthly' },
  { loc: 'https://www.weaddbots.com/updates', priority: '0.7', changefreq: 'weekly' },
  { loc: 'https://www.weaddbots.com/privacy', priority: '0.2', changefreq: 'yearly' },
  { loc: 'https://www.weaddbots.com/terms', priority: '0.2', changefreq: 'yearly' },
  ...updates.map((post) => ({
    loc: `https://www.weaddbots.com/updates/${post.slug}`,
    priority: '0.6',
    changefreq: 'monthly',
  })),
];

export const GET: APIRoute = () => {
  const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages.map((page) => `  <url>
    <loc>${page.loc}</loc>
    <lastmod>2026-12-10</lastmod>
    <changefreq>${page.changefreq}</changefreq>
    <priority>${page.priority}</priority>
  </url>`).join('\n')}
</urlset>
`;
  return new Response(body, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
