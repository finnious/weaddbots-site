#!/usr/bin/env node
/**
 * The test rebuild renders meetup callouts from meetup-events.json at build time.
 * This script prints the next event using the same rules as the site.
 * It does not rewrite HTML.
 *
 * Status: "scheduled" (canonical) and "confirmed" (this repo's legacy value) both count.
 * Next = earliest of those with date >= today in America/Chicago.
 * JSON-LD offsets use America/Chicago (-06:00 in winter).
 */
import { bannerLabel, eventInterval, nextEvent, nextLine, upcomingEvents } from '../src/lib/meetup.mjs';

const next = nextEvent();
if (!next) {
  console.log('No upcoming scheduled meetup.');
  process.exit(0);
}
const interval = eventInterval(next);
console.log(bannerLabel(next));
console.log(nextLine(next));
console.log(interval.start, interval.end);
console.log('Upcoming:', upcomingEvents().map((event) => event.date_iso).join(', '));
console.log('Rebuild the site after editing meetup-events.json: npm run build');
