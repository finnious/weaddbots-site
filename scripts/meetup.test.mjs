import assert from 'node:assert/strict';
import {
  chicagoOffset,
  eventInterval,
  nextEvent,
  upcomingEvents,
  meetupData,
} from '../src/lib/meetup.mjs';
import { redirectTarget } from '../src/lib/redirects.mjs';

const dec10 = '2026-12-10';
assert.equal(chicagoOffset(dec10), '-06:00', 'December is Central Standard Time');
assert.equal(chicagoOffset('2026-07-09'), '-05:00', 'July is Central Daylight Time');

const upcoming = upcomingEvents(meetupData, dec10);
assert.deepEqual(upcoming.map((event) => event.date_iso), ['2026-12-10', '2026-12-17', '2026-12-29']);
assert.equal(nextEvent(meetupData, dec10).id, 'WAB-2026-12-10-Germantown');
assert.equal(nextEvent(meetupData, '2026-12-11').id, 'WAB-2026-12-17-Germantown');
assert.equal(nextEvent(meetupData, '2026-12-30'), null);

const interval = eventInterval(upcoming[0]);
assert.equal(interval.start, '2026-12-10T09:15:00-06:00');
assert.equal(interval.end, '2026-12-10T09:45:00-06:00');

const scheduled = {
  events: [
    { id: 'a', status: 'scheduled', date_iso: '2026-12-17', day_of_week: 'Thursday', time: '9:15 - 9:45 AM', area: 'Germantown', venue_private: 'Congregation Coffee, 3060 Forest Hill Irene Rd, Germantown, TN 38138', venue_public: true },
    { id: 'b', status: 'confirmed', date_iso: '2026-12-10', day_of_week: 'Thursday', time: '9:15 – 9:45 AM', area: 'Germantown', venue_private: 'Congregation Coffee, 3060 Forest Hill Irene Rd, Germantown, TN 38138', venue_public: true },
  ],
};
assert.equal(nextEvent(scheduled, dec10).id, 'b');

assert.equal(redirectTarget('/events'), '/events/memphis-ai-meetup');
assert.equal(redirectTarget('/events/'), '/events/memphis-ai-meetup');
assert.equal(redirectTarget('/rebecca'), '/');
assert.equal(redirectTarget('/locations/germantown/'), '/events/memphis-ai-meetup');
assert.equal(redirectTarget('/contact'), null);

console.log('meetup tests passed');
