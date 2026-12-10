/**
 * Cut, merged, and legacy paths.
 * Keys have no trailing slash. The worker and _redirects also match the slashed form.
 * Destinations are the kept pages from the Dec 9 style guide, section 7, as Scott confirmed.
 */
export const redirects = {
  '/events': '/events/memphis-ai-meetup',
  '/rebecca': '/',
  '/workshops': '/',
  '/org-chart': '/about',
  '/quiz': '/contact',
  '/build-with-me': '/contact',
  '/locations': '/events/memphis-ai-meetup',
  '/locations/midtown-memphis': '/events/memphis-ai-meetup',
  '/locations/downtown-memphis': '/events/memphis-ai-meetup',
  '/locations/germantown': '/events/memphis-ai-meetup',
  '/locations/collierville': '/events/memphis-ai-meetup',
  '/locations/east-memphis': '/events/memphis-ai-meetup',
  '/locations/olive-branch': '/events/memphis-ai-meetup',
  '/events/memphis-ai-meetup-jan-2026': '/events/memphis-ai-meetup',
  '/events/memphis-ai-meetup-feb-2026': '/events/memphis-ai-meetup',
  '/events/memphis-ai-meetup-mar-2026': '/events/memphis-ai-meetup',
  '/events/memphis-ai-meetup-apr-2026': '/events/memphis-ai-meetup',
  '/memphis-ai-meetup-feb-2026': '/events/memphis-ai-meetup',
};

export function redirectTarget(pathname) {
  const bare = pathname.length > 1 && pathname.endsWith('/') ? pathname.slice(0, -1) : pathname;
  return redirects[bare] || null;
}
