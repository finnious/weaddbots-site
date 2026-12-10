// Site-wide constants and the preview/production switch.
//
// SITE_MODE defaults to "preview": every page gets <meta name="robots" content="noindex, nofollow">,
// public/_headers sends X-Robots-Tag, and /robots.txt disallows everything.
// Only build with PUBLIC_SITE_MODE=production if Scott approves this build for the real domain.
export const SITE_MODE: 'preview' | 'production' =
  import.meta.env.PUBLIC_SITE_MODE === 'production' ? 'production' : 'preview';
export const IS_PREVIEW = SITE_MODE !== 'production';

export const SITE_URL = 'https://www.weaddbots.com';
export const SITE_NAME = 'WeAddBots';
export const LEGAL_NAME = 'Creating Value LLC';
export const PARENT_URL = 'https://www.creatingvaluellc.com';

export const PHONE_DISPLAY = '(901) 676-7697';
export const PHONE_TEL = '+19016767697';

export const GA4_ID = 'G-WCKLX73V4P';
export const CLICKY_ID = 101500449;
export const GSC_VERIFICATION = 'xFCfYJuYONf_4o6qTULFYZXpc1ql5Y3caBYB3CEHSKg';

// Google Calendar appointment schedule (same embed as the live /contact page).
export const DISCOVERY_CALENDAR_SRC =
  'https://calendar.google.com/calendar/appointments/schedules/AcZssZ3SY4Rx9d8x2YGMPYEyPyzq-ygS2Vnf5Vwtr7-GiUUP0bVEiQtFsaZBnVtNGIMuxL1aPmhgGn_a?gv=true';

export const LINKEDIN_COMPANY = 'https://www.linkedin.com/company/weaddbots/';
export const LINKEDIN_SCOTT = 'https://www.linkedin.com/in/scottfinney/';

// Primary and secondary actions (brand style guide, section 6).
export const PRIMARY_CTA = { href: '/contact', label: 'Book a free 20-minute discovery', short: 'Book 20 Minutes' };
export const SECONDARY_CTA = { href: '/events/memphis-ai-meetup', label: 'RSVP for the meetup' };

// GHL custom field IDs used by the live forms. Do not change.
export const GHL_FIELDS = {
  inquiryType: 'eITRQJpf0jUlGI8aOm6o',
  aiQuestion: 'nWoiZK1FlDAvd4qKSVMI',
  preferences: 'pGVZpiJGCT9XgPJalNSC',
  eventNames: 'vo9iUqMmSpGpCEFM5C66',
  pageUrl: 'Q8mqK6YWLAExkUX84K1R',
  message: 'KgJnGSZT2gnK4LvWbTnZ',
} as const;
