import data from '../../meetup-events.json' with { type: 'json' };

/**
 * Status mapping, explicit:
 * The file in this repo still uses the legacy status "confirmed".
 * The canonical meetup file uses "scheduled" (and may set site_next).
 * Both count as a date we can publish. "past" and "canceled" do not.
 */
export function isScheduledStatus(status) {
  return status === 'scheduled' || status === 'confirmed';
}

export function chicagoToday(now = new Date()) {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Chicago',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(now);
}

/** Offset for America/Chicago on that calendar date, e.g. "-06:00" in winter. */
export function chicagoOffset(dateISO) {
  const probe = new Date(`${dateISO}T16:00:00Z`);
  const tz = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/Chicago',
    timeZoneName: 'longOffset',
  })
    .formatToParts(probe)
    .find((part) => part.type === 'timeZoneName')?.value || '';
  const match = tz.match(/GMT([+-])(\d{1,2})(?::(\d{2}))?/);
  if (!match) return '-06:00';
  return `${match[1]}${match[2].padStart(2, '0')}:${match[3] || '00'}`;
}

export function splitTime(time) {
  const parts = String(time).split(/\s*(?:\u2013|-)\s*/);
  const start = (parts[0] || '').trim();
  const end = (parts[1] || '').trim();
  return { start, end, display: end ? `${start} to ${end}` : start };
}

export function to24(timeStr, fullTime) {
  const match = String(timeStr).match(/(\d{1,2}):(\d{2})\s*(AM|PM)?/i);
  if (!match) return '09:00';
  let hour = parseInt(match[1], 10);
  const minutes = match[2];
  let period = match[3];
  if (!period) {
    period = String(fullTime || timeStr).match(/AM|PM/i)?.[0] || 'AM';
  }
  if (period.toUpperCase() === 'PM' && hour !== 12) hour += 12;
  if (period.toUpperCase() === 'AM' && hour === 12) hour = 0;
  return `${String(hour).padStart(2, '0')}:${minutes}`;
}

export function venueParts(event) {
  const bits = (event.venue_private || '').split(',').map((part) => part.trim());
  const regionZip = (bits[3] || '').split(/\s+/).filter(Boolean);
  const isPublic = Boolean(event.venue_public && bits[0]);
  return {
    name: isPublic ? bits[0] : event.area,
    street: isPublic ? (bits[1] || '') : '',
    locality: isPublic ? (bits[2] || event.area) : event.area,
    region: isPublic ? (regionZip[0] || 'TN') : 'TN',
    postal: isPublic ? (regionZip[1] || '') : '',
    line: isPublic ? `${bits[0]}, ${event.area}` : event.area,
  };
}

export function monthDay(event) {
  const date = new Date(`${event.date_iso}T12:00:00Z`);
  const month = date.toLocaleString('en-US', { month: 'short', timeZone: 'UTC' });
  const monthLong = date.toLocaleString('en-US', { month: 'long', timeZone: 'UTC' });
  return { month, monthLong, day: date.getUTCDate(), year: date.getUTCFullYear() };
}

export function upcomingEvents(source = data, today = chicagoToday()) {
  return source.events
    .filter((event) => isScheduledStatus(event.status) && event.date_iso >= today)
    .sort((a, b) => a.date_iso.localeCompare(b.date_iso));
}

/** Next = earliest scheduled event with date >= today. site_next is ignored if it disagrees. */
export function nextEvent(source = data, today = chicagoToday()) {
  return upcomingEvents(source, today)[0] || null;
}

export function bannerLabel(event) {
  const { month, day } = monthDay(event);
  const dow = event.day_of_week.slice(0, 3);
  return `${dow}, ${month} ${day}. ${event.area}.`;
}

export function nextLine(event) {
  const { month, day } = monthDay(event);
  const time = splitTime(event.time);
  return `Next: ${event.day_of_week}, ${month} ${day}. ${time.display}. ${venueParts(event).line}.`;
}

export function eventInterval(event) {
  const time = splitTime(event.time);
  const offset = chicagoOffset(event.date_iso);
  return {
    start: `${event.date_iso}T${to24(time.start, event.time)}:00${offset}`,
    end: `${event.date_iso}T${to24(time.end, event.time)}:00${offset}`,
    offset,
  };
}

export function eventSchema(event) {
  const { monthLong, day, year } = monthDay(event);
  const interval = eventInterval(event);
  const place = venueParts(event);
  return {
    '@type': 'Event',
    '@id': `https://www.weaddbots.com/events/memphis-ai-meetup#event-${event.date_iso}`,
    name: `Memphis AI Meetup, ${monthLong} ${day}, ${year}`,
    description: 'Free weekly in-person AI meetup for operators in Memphis. Coffee and conversation, not a tech event. No pitch, no slides, no selling. Bring what you used AI for this week.',
    startDate: interval.start,
    endDate: interval.end,
    eventStatus: 'https://schema.org/EventScheduled',
    eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
    isAccessibleForFree: true,
    location: {
      '@type': 'Place',
      name: place.name,
      address: {
        '@type': 'PostalAddress',
        streetAddress: place.street,
        addressLocality: place.locality,
        addressRegion: place.region,
        postalCode: place.postal,
        addressCountry: 'US',
      },
    },
    organizer: {
      '@type': 'Organization',
      name: 'WeAddBots',
      url: 'https://www.weaddbots.com',
    },
    performer: {
      '@type': 'Person',
      name: 'Scott Finney',
    },
  };
}

export { data as meetupData };
