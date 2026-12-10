import type { APIRoute } from 'astro';
import raw from '../../meetup-events.json';
// Publishes the repo-root meetup-events.json at /meetup-events.json, as on the live site.
export const GET: APIRoute = () => new Response(JSON.stringify(raw, null, 2), { headers: { 'Content-Type': 'application/json; charset=utf-8' } });
