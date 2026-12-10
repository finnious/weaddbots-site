// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import { writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const PREVIEW = process.env.PUBLIC_SITE_MODE !== 'production';

// Writes dist/_headers. In preview mode every response carries X-Robots-Tag: noindex.
const headersFile = {
  name: 'wab-headers',
  hooks: {
    'astro:build:done': async ({ dir }) => {
      const lines = ['/*', '  X-Content-Type-Options: nosniff', '  Referrer-Policy: strict-origin-when-cross-origin'];
      if (PREVIEW) lines.push('  X-Robots-Tag: noindex, nofollow');
      lines.push('', '/_astro/*', '  Cache-Control: public, max-age=31536000, immutable', '');
      await writeFile(fileURLToPath(new URL('_headers', dir)), lines.join('\n'));
    },
  },
};

// Live URLs have no trailing slash (/about, /events/memphis-ai-meetup).
// 'preserve' writes about.astro -> about.html and updates/index.astro -> updates/index.html,
// which Cloudflare static assets serve at /about and /updates/ like the live site.
export default defineConfig({
  site: 'https://www.weaddbots.com',
  trailingSlash: 'ignore',
  build: { format: 'preserve' },
  integrations: [headersFile],
  vite: { plugins: [tailwindcss()] },
});
