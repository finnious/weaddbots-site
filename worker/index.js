// Cloudflare Worker entry for the weaddbots-claude test build.
// Static pages come from the ASSETS binding (./dist). The two form endpoints reuse the
// existing Pages Functions in ../functions/api unchanged, so field names, tags and the
// GHL v2 calls stay byte-for-byte the same as the live site.
import * as submit from '../functions/api/submit.js';
import * as unsubscribe from '../functions/api/unsubscribe.js';

const ROUTES = {
  '/api/submit': submit,
  '/api/unsubscribe': unsubscribe,
};

// Preview builds must never be indexed. Keep this header on API responses too.
const NOINDEX = 'noindex, nofollow';

function withNoindex(response) {
  const r = new Response(response.body, response);
  r.headers.set('X-Robots-Tag', NOINDEX);
  return r;
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const path = url.pathname.replace(/\/+$/, '');
    const mod = ROUTES[path];

    if (mod) {
      const context = { request, env, params: {}, waitUntil: ctx.waitUntil.bind(ctx), next: () => env.ASSETS.fetch(request) };
      let res;
      if (request.method === 'POST' && mod.onRequestPost) res = await mod.onRequestPost(context);
      else if (request.method === 'OPTIONS' && mod.onRequestOptions) res = await mod.onRequestOptions(context);
      else res = new Response(JSON.stringify({ success: false, error: 'Method not allowed' }), {
        status: 405,
        headers: { 'Content-Type': 'application/json', Allow: 'POST, OPTIONS' },
      });
      return withNoindex(res);
    }

    // Anything else that reaches the Worker falls through to static assets.
    return withNoindex(await env.ASSETS.fetch(request));
  },
};
