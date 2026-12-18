/**
 * /63017a44e9fce9b3ba7
 * First-party proxy for Clicky beacons (pageviews, goals, events).
 */
import { beaconProxyHeaders, proxyResponse } from './_clicky.mjs';

const UPSTREAM_ORIGIN = 'https://in.getclicky.com/in.php';

export async function onRequest(context) {
    const { request } = context;
    const incoming = new URL(request.url);
    const upstreamUrl = new URL(UPSTREAM_ORIGIN);
    upstreamUrl.search = incoming.search;
    const hasBody = request.method !== 'GET' && request.method !== 'HEAD';

    try {
        const upstream = await fetch(upstreamUrl.toString(), {
            method: request.method,
            headers: beaconProxyHeaders(request),
            body: hasBody ? request.body : undefined,
            redirect: 'manual'
        });
        return proxyResponse(upstream, { forwardSetCookie: true });
    } catch {
        return new Response('Clicky beacon proxy failed', {
            status: 502,
            headers: { 'cache-control': 'no-store' }
        });
    }
}
