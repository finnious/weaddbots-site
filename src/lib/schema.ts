import { SITE_URL, PHONE_TEL, PARENT_URL, LINKEDIN_COMPANY, LINKEDIN_SCOTT } from './site';
import type { Meetup } from './meetups';

export const ORG_ID = `${SITE_URL}/#organization`;
export const PERSON_ID = `${SITE_URL}/about#scott-finney`;
export const SERIES_ID = `${SITE_URL}/events/memphis-ai-meetup#meetup-series`;

/** Organization, WebSite and founder nodes. Same facts as the live site, minus the stale six-area list. */
export function orgGraph() {
  return [
    {
      '@type': 'Organization',
      '@id': ORG_ID,
      name: 'WeAddBots',
      legalName: 'Creating Value LLC',
      url: SITE_URL,
      logo: `${SITE_URL}/favicon.svg`,
      description:
        'The systems layer between the tools you already pay for and the people who keep your business running. AI automation for established Memphis businesses.',
      telephone: PHONE_TEL.replace(/^\+1/, '+1-').replace(/(\d{3})(\d{3})(\d{4})$/, '$1-$2-$3'),
      areaServed: { '@type': 'City', name: 'Memphis', containedInPlace: { '@type': 'State', name: 'Tennessee' } },
      founder: { '@id': PERSON_ID },
      parentOrganization: { '@type': 'Organization', name: 'Creating Value LLC', url: PARENT_URL },
      sameAs: [LINKEDIN_COMPANY, LINKEDIN_SCOTT, 'https://x.com/finnious'],
    },
    { '@type': 'WebSite', '@id': `${SITE_URL}/#website`, name: 'WeAddBots', url: SITE_URL, publisher: { '@id': ORG_ID } },
    {
      '@type': 'Person',
      '@id': PERSON_ID,
      name: 'Scott Finney',
      jobTitle: 'Founder',
      url: `${SITE_URL}/about`,
      image: `${SITE_URL}/img/scott-finney.jpg`,
      worksFor: { '@id': ORG_ID },
      sameAs: [LINKEDIN_SCOTT, 'https://x.com/finnious', 'https://www.creatingvaluellc.com/about'],
    },
  ];
}

export function breadcrumbs(items: { name: string; path: string }[]) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: [{ name: 'Home', path: '/' }, ...items].map((it, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: it.name,
      item: new URL(it.path, SITE_URL).href,
    })),
  };
}

export function faqPage(qas: { q: string; a: string }[]) {
  return {
    '@type': 'FAQPage',
    mainEntity: qas.map(({ q, a }) => ({
      '@type': 'Question',
      name: q,
      acceptedAnswer: { '@type': 'Answer', text: a.replace(/<[^>]+>/g, '') },
    })),
  };
}

/** Event JSON-LD. Offsets come from meetups.ts, so December is -06:00 (CST) and summer is -05:00 (CDT). */
export function eventNode(m: Meetup) {
  const location = m.venueName
    ? {
        '@type': 'Place',
        name: m.venueName,
        address: {
          '@type': 'PostalAddress',
          streetAddress: m.street,
          addressLocality: m.locality,
          addressRegion: m.region,
          postalCode: m.postal,
          addressCountry: 'US',
        },
      }
    : { '@type': 'Place', name: m.area, address: { '@type': 'PostalAddress', addressLocality: m.locality, addressRegion: m.region, addressCountry: 'US' } };
  return {
    '@type': 'Event',
    '@id': `${SITE_URL}/events/memphis-ai-meetup#event-${m.date_iso}`,
    name: `Memphis AI Meetup, ${m.monthLong} ${m.dayNum}, ${m.date_iso.slice(0, 4)}`,
    description:
      'Free weekly in-person meetup for Memphis operators already using AI. Thirty minutes over coffee. Bring what you used AI for this week. No pitch, no slides, no selling.',
    startDate: m.startISO,
    endDate: m.endISO,
    eventStatus: 'https://schema.org/EventScheduled',
    eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
    location,
    organizer: { '@id': ORG_ID },
    performer: { '@id': PERSON_ID },
    isAccessibleForFree: true,
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD', availability: 'https://schema.org/InStock', url: `${SITE_URL}/events/memphis-ai-meetup` },
    image: `${SITE_URL}/img/og-image.png`,
    superEvent: { '@id': SERIES_ID },
  };
}
