/**
 * Shared helpers for the first-party Clicky reverse proxy.
 * This module does not export onRequest, so Pages does not route it.
 */

const PASSTHROUGH_RESPONSE_HEADERS = [
    'content-type',
    'cache-control',
    'expires',
    'etag',
    'last-modified',
    'vary'
];

export function clientIp(request) {
    const connectingIp = request.headers.get('CF-Connecting-IP');
    if (connectingIp && connectingIp.trim()) return connectingIp.trim();
    const forwardedFor = request.headers.get('X-Forwarded-For');
    if (forwardedFor && forwardedFor.trim()) return forwardedFor.trim();
    return '';
}

export function requestHost(request) {
    const host = request.headers.get('Host');
    if (host && host.trim()) return host.trim();
    return new URL(request.url).host;
}

/** Script upstream headers. Never includes Cookie. */
export function scriptProxyHeaders(request) {
    const headers = new Headers();
    const forwardedFor = clientIp(request);
    if (forwardedFor) headers.set('X-Forwarded-For', forwardedFor);
    return headers;
}

/** Beacon upstream headers, including the Clicky cookie allow-list. */
export function beaconProxyHeaders(request) {
    const headers = new Headers();
    headers.set('X-Forwarded-Proto', 'https');
    headers.set('X-Forwarded-Host', requestHost(request));

    const forwardedFor = clientIp(request);
    if (forwardedFor) headers.set('X-Forwarded-For', forwardedFor);

    const userAgent = request.headers.get('User-Agent');
    if (userAgent) headers.set('User-Agent', userAgent);

    const referer = request.headers.get('Referer');
    if (referer) headers.set('Referer', referer);

    const cookie = beaconCookieHeader(request.headers.get('Cookie'));
    if (cookie) headers.set('Cookie', cookie);

    const hasBody = request.method !== 'GET' && request.method !== 'HEAD';
    if (hasBody) {
        const contentType = request.headers.get('Content-Type');
        if (contentType) headers.set('Content-Type', contentType);
    }
    return headers;
}

/**
 * Forward _cky_ignore and _cky_osa only when _cky_ignore is present.
 * Otherwise return "" so the caller omits the Cookie header entirely.
 */
export function beaconCookieHeader(cookieHeader) {
    if (!cookieHeader) return '';
    const selected = new Map();
    for (const part of cookieHeader.split(';')) {
        const trimmed = part.trim();
        if (!trimmed) continue;
        const eq = trimmed.indexOf('=');
        if (eq <= 0) continue;
        const name = trimmed.slice(0, eq).trim();
        const value = trimmed.slice(eq + 1).trim();
        if (name === '_cky_ignore' || name === '_cky_osa') {
            selected.set(name, value);
        }
    }
    if (!selected.has('_cky_ignore')) return '';
    const forwarded = [`_cky_ignore=${selected.get('_cky_ignore')}`];
    if (selected.has('_cky_osa')) {
        forwarded.push(`_cky_osa=${selected.get('_cky_osa')}`);
    }
    return forwarded.join('; ');
}

/** Drop Domain so Set-Cookie is stored on this host, not getclicky.com. */
export function rewriteSetCookie(cookie) {
    return cookie
        .split(';')
        .map((part) => part.trim())
        .filter((part) => part && !/^domain=/i.test(part))
        .join('; ');
}

export function proxyResponse(upstream, { forwardSetCookie = false, fallbackContentType } = {}) {
    const headers = new Headers();
    for (const name of PASSTHROUGH_RESPONSE_HEADERS) {
        const value = upstream.headers.get(name);
        if (!value) continue;
        if (name === 'vary') {
            const parts = [...new Set(value.split(',').map((part) => part.trim()).filter(Boolean))];
            if (parts.length) headers.set(name, parts.join(', '));
        } else {
            headers.set(name, value);
        }
    }
    if (!headers.has('content-type') && fallbackContentType) {
        headers.set('content-type', fallbackContentType);
    }
    if (forwardSetCookie && typeof upstream.headers.getSetCookie === 'function') {
        for (const cookie of upstream.headers.getSetCookie()) {
            const rewritten = rewriteSetCookie(cookie);
            if (rewritten) headers.append('set-cookie', rewritten);
        }
    }
    return new Response(upstream.body, {
        status: upstream.status,
        statusText: upstream.statusText,
        headers
    });
}
