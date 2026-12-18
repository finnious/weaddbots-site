/**
 * GET /7ab5b0f21f248954ec4.js
 * First-party proxy for Clicky's tracker script.
 * The extra .js extension is how Pages Functions keeps ".js" in the URL.
 */
import { proxyResponse, scriptProxyHeaders } from './_clicky.mjs';

const UPSTREAM = 'https://static.getclicky.com/js?in=%2F63017a44e9fce9b3ba7';

export async function onRequestGet(context) {
    try {
        const upstream = await fetch(UPSTREAM, {
            method: 'GET',
            headers: scriptProxyHeaders(context.request),
            redirect: 'manual'
        });
        return proxyResponse(upstream, {
            fallbackContentType: 'text/javascript; charset=utf-8'
        });
    } catch {
        return new Response('Clicky script proxy failed', {
            status: 502,
            headers: { 'cache-control': 'no-store' }
        });
    }
}
