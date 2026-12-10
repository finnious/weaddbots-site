import type { APIRoute } from 'astro';
import { IS_PREVIEW, SITE_URL } from '../lib/site';

// Preview: block everything. Production: the live site's rules (AI crawlers explicitly allowed).
const PRODUCTION = `# WeAddBots.com robots.txt
# AI crawlers explicitly allowed

User-agent: GPTBot
Allow: /

User-agent: ChatGPT-User
Allow: /

User-agent: ClaudeBot
Allow: /

User-agent: PerplexityBot
Allow: /

User-agent: Google-Extended
Allow: /

User-agent: Googlebot
Allow: /

User-agent: Bingbot
Allow: /

User-agent: *
Allow: /

Sitemap: ${SITE_URL}/sitemap.xml
LLMsTxt: ${SITE_URL}/llms.txt
`;

const PREVIEW = `# Test preview of a weaddbots.com rebuild. Not for indexing.
User-agent: *
Disallow: /
`;

export const GET: APIRoute = () =>
  new Response(IS_PREVIEW ? PREVIEW : PRODUCTION, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
