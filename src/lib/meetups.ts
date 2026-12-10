// Next-meetup data. Single source: /meetup-events.json at the repo root.
//
// Rules (wab-sync-next): Next = earliest event with status "scheduled" and date >= today (Central time).
// Schema mapping is explicit so the repo copy and the canonical file both work:
//   canonical status "scheduled"  == repo status "confirmed"   -> upcoming
//   "past", "canceled", anything else                          -> not shown
// If the canonical file sets `site_next` (an event id), that event is used as Next when it is still upcoming.
import raw from '../../meetup-events.json';

export interface MeetupEvent {
  id: string; // GHL date tag, e.g. WAB-2026-12-10-Germantown. Sent exactly as-is.
  status: string;
  date_iso: string;
  day_of_week: string;
  date_display: string;
  time: string;
  area: string;
  venue_private?: string;
  venue_public?: boolean;
}

export interface Meetup extends MeetupEvent {
  dayShort: string; // Thu
  monthShort: string; // Dec
  dayNum: number; // 10
  monthLong: string; // December
  startLabel: string; // 9:15 AM
  endLabel: string; // 9:45 AM
  timeLabel: string; // 9:15 to 9:45 AM
  startISO: string; // 2026-12-10T09:15:00-06:00
  endISO: string;
  venueName: string | null; // only when venue_public
  street: string;
  locality: string;
  region: string;
  postal: string;
  placeLabel: string; // "Congregation Coffee, Germantown" or "Germantown"
}

const UPCOMING_STATUSES = new Set(['scheduled', 'confirmed']);
const TZ = 'America/Chicago';

const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];

/** Today's date (YYYY-MM-DD) in Central time. */
export function todayCentral(now = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit' }).format(now);
}

/** UTC offset for a Central-time wall clock on a given date: "-06:00" (CST) or "-05:00" (CDT). */
export function centralOffset(dateIso: string, hhmm: string): string {
  // Probe at the wall-clock time interpreted as CST; good enough away from the 2 AM switch.
  const probe = new Date(`${dateIso}T${hhmm}:00-06:00`);
  const part = new Intl.DateTimeFormat('en-US', { timeZone: TZ, timeZoneName: 'longOffset' })
    .formatToParts(probe)
    .find((p) => p.type === 'timeZoneName')?.value; // "GMT-06:00"
  const m = part?.match(/GMT([+-]\d{2}:\d{2})/);
  return m ? m[1] : '-06:00';
}

function to24(piece: string, whole: string): string {
  const m = piece.match(/(\d{1,2}):(\d{2})\s*(AM|PM)?/i);
  if (!m) return '09:00';
  let h = parseInt(m[1], 10);
  const period = (m[3] || whole.match(/AM|PM/i)?.[0] || 'AM').toUpperCase();
  if (period === 'PM' && h !== 12) h += 12;
  if (period === 'AM' && h === 12) h = 0;
  return `${String(h).padStart(2, '0')}:${m[2]}`;
}

function label(piece: string, whole: string): string {
  const t = piece.trim();
  return /AM|PM/i.test(t) ? t : `${t} ${(whole.match(/AM|PM/i)?.[0] || 'AM').toUpperCase()}`;
}

function sameHalf(a: string, b: string, whole: string): boolean {
  const half = (p: string) => (p.match(/AM|PM/i)?.[0] || whole.match(/AM|PM/i)?.[0] || 'AM').toUpperCase();
  return !/AM|PM/i.test(a) || half(a) === half(b);
}

export function enrich(e: MeetupEvent): Meetup {
  const [y, mo, d] = e.date_iso.split('-').map(Number);
  const [startRaw, endRaw = startRaw] = e.time.split(/\s*[–—-]\s*/);
  const start24 = to24(startRaw, e.time);
  const end24 = to24(endRaw, e.time);
  const bits = (e.venue_private || '').split(',').map((s) => s.trim());
  const regionZip = (bits[3] || '').split(/\s+/).filter(Boolean);
  const venueName = e.venue_public && bits[0] ? bits[0] : null;
  return {
    ...e,
    dayShort: e.day_of_week.slice(0, 3),
    monthShort: MONTHS[mo - 1].slice(0, 3),
    monthLong: MONTHS[mo - 1],
    dayNum: d,
    startLabel: label(startRaw, e.time),
    endLabel: label(endRaw, e.time),
    timeLabel: sameHalf(startRaw, endRaw, e.time) ? `${startRaw.trim().replace(/\s*(AM|PM)/i, '')} to ${label(endRaw, e.time)}` : `${label(startRaw, e.time)} to ${label(endRaw, e.time)}`,
    startISO: `${e.date_iso}T${start24}:00${centralOffset(e.date_iso, start24)}`,
    endISO: `${e.date_iso}T${end24}:00${centralOffset(e.date_iso, end24)}`,
    venueName,
    street: venueName ? bits[1] || '' : '',
    locality: bits[2] || e.area,
    region: regionZip[0] || 'TN',
    postal: venueName ? regionZip[1] || '' : '',
    placeLabel: venueName ? `${venueName}, ${e.area}` : e.area,
  };
}

const data = raw as { events: MeetupEvent[]; site_next?: string };

/** All upcoming scheduled meetups (date >= today, Central), soonest first. */
export function upcomingMeetups(today = todayCentral()): Meetup[] {
  return data.events
    .filter((e) => UPCOMING_STATUSES.has(String(e.status).toLowerCase()) && e.date_iso >= today)
    .sort((a, b) => a.date_iso.localeCompare(b.date_iso))
    .map(enrich);
}

export function nextMeetup(today = todayCentral()): Meetup | null {
  const list = upcomingMeetups(today);
  if (data.site_next) {
    const pinned = list.find((e) => e.id === data.site_next);
    if (pinned) return pinned;
  }
  return list[0] ?? null;
}
