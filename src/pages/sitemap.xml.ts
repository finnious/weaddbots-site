import type { APIRoute } from 'astro';
import { SITE_URL } from '../lib/site';

// Kept pages only. Cut and merged pages are 301s in public/_redirects.
const PAGES: { path: string; lastmod: string; changefreq: string; priority: string }[] = [
  { path: '/', lastmod: '2026-12-10', changefreq: 'weekly', priority: '1.0' },
  { path: '/contact', lastmod: '2026-12-10', changefreq: 'monthly', priority: '0.9' },
  { path: '/events/memphis-ai-meetup', lastmod: '2026-12-10', changefreq: 'weekly', priority: '0.9' },
  { path: '/services', lastmod: '2026-12-10', changefreq: 'monthly', priority: '0.8' },
  { path: '/about', lastmod: '2026-12-10', changefreq: 'monthly', priority: '0.8' },
  { path: '/faq', lastmod: '2026-12-10', changefreq: 'monthly', priority: '0.7' },
  { path: '/newsletter', lastmod: '2026-12-10', changefreq: 'monthly', priority: '0.6' },
  { path: '/updates/', lastmod: '2026-12-10', changefreq: 'weekly', priority: '0.7' },
  { path: '/updates/dedicated-ai-agent-laptop', lastmod: '2026-06-11', changefreq: 'yearly', priority: '0.6' },
  { path: '/updates/inventory-intelligence-case-study', lastmod: '2026-05-05', changefreq: 'yearly', priority: '0.6' },
  { path: '/updates/meetup-origin-story', lastmod: '2026-04-27', changefreq: 'yearly', priority: '0.5' },
  { path: '/updates/ai-blood-work-analysis', lastmod: '2026-04-27', changefreq: 'yearly', priority: '0.5' },
  { path: '/updates/ai-nonprofit-grant-writing', lastmod: '2026-04-27', changefreq: 'yearly', priority: '0.5' },
  { path: '/updates/ai-healthcare-insurance', lastmod: '2026-04-27', changefreq: 'yearly', priority: '0.5' },
];

export const GET: APIRoute = () => {
  const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${PAGES.map((p) => `  <url>
    <loc>${new URL(p.path, SITE_URL).href}</loc>
    <lastmod>${p.lastmod}</lastmod>
    <changefreq>${p.changefreq}</changefreq>
    <priority>${p.priority}</priority>
  </url>`).join('\n')}
</urlset>
`;
  return new Response(body, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
