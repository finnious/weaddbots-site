import { redirectTarget } from '../src/lib/redirects.mjs';
import { preflight, submit, unsubscribe } from './api.js';

const PREVIEW_ROBOTS = `User-agent: *
Disallow: /

# Preview build. This worker is not the live weaddbots.com site.
# Production crawler rules live in public/robots.production.txt.
`;

function withRobots(response) {
  const headers = new Headers(response.headers);
  headers.set('X-Robots-Tag', 'noindex, nofollow');
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const path = url.pathname;

    if (path === '/api/submit' || path === '/api/unsubscribe') {
      if (request.method === 'OPTIONS') return withRobots(preflight());
      if (request.method !== 'POST') {
        return withRobots(new Response(JSON.stringify({ success: false, error: 'Method not allowed' }), {
          status: 405,
          headers: { 'Content-Type': 'application/json', Allow: 'POST, OPTIONS' },
        }));
      }
      const handler = path === '/api/submit' ? submit : unsubscribe;
      return withRobots(await handler(request, env));
    }

    const target = redirectTarget(path);
    if (target) {
      return withRobots(Response.redirect(new URL(target, url.origin), 301));
    }

    if (path === '/robots.txt') {
      return withRobots(new Response(PREVIEW_ROBOTS, {
        headers: { 'Content-Type': 'text/plain; charset=utf-8' },
      }));
    }

    // Astro emits /unsubscribe/index.html. Fetch the slashed path ourselves so
    // /unsubscribe returns 200 instead of a trailing-slash redirect.
    const last = path.split('/').pop() || '';
    const looksLikeFile = last.includes('.');
    let assetRequest = request;
    if (path !== '/' && !path.endsWith('/') && !looksLikeFile) {
      const slashed = new URL(url);
      slashed.pathname = `${path}/`;
      assetRequest = new Request(slashed, request);
    }

    const asset = await env.ASSETS.fetch(assetRequest);
    return withRobots(asset);
  },
};
