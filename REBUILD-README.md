# WeAddBots test rebuild (Grok)

This is the Grok half of the side-by-side test rebuild. It follows the Dec 9, 2026 brand style guide, including Scott's answers to the section 9 questions. Nothing here was deployed to weaddbots.com, and nothing was written to GoHighLevel.

Do not merge this branch. Do not point the live Cloudflare Pages project at it.

## What I built

An Astro 5 + Tailwind 4 static site, served by a Cloudflare Worker named `weaddbots-grok` (`wrangler.jsonc`). Static files come from `dist/`. The Worker runs first so it can handle `/api/submit`, `/api/unsubscribe`, the 301 map, `/robots.txt`, and the `X-Robots-Tag: noindex, nofollow` header.

Typography is Manrope (700, 800) for headings and the wordmark, and Source Sans 3 (400, 600) for body and UI. Both are self-hosted through Fontsource with `font-display: swap`. The wordmark is one component, `src/components/Wordmark.astro`. Swap the markup there when a real logo arrives. The favicon W is unchanged.

Primary buttons are ink `#232121` on teal `#00ABC7`. Hover keeps that fill and adds a navy outline. It does not darken the teal. Secondary buttons are a navy outline on white. On the navy band, the secondary button is a white outline. The header button says "Book 20 Minutes" and goes to `/contact`. Paired actions put discovery first and the meetup RSVP second.

The next-meetup banner is RSVP only. No discovery call in that bar.

## Page map vs the live site

Section 7 of the style guide, applied as written. "Review" and "cut or review" items are called out below.

| Live path | This build | Why |
|---|---|---|
| `/` | Kept | Positioning line first. Discovery call, then RSVP. |
| `/contact` | Kept | Calendar embed is above the form. Same Google appointment URL. |
| `/events/memphis-ai-meetup` | Kept, edited | Stale cards removed. No "rotating" wording. |
| `/events/` | 301 to the meetup page | Guide said merge. |
| `/about` | Kept, edited | Page Robbins section and badge removed. Org-chart link removed. |
| `/newsletter` | Kept | Same tags as today. |
| `/faq` | Kept, edited | Rebecca block removed. Meetup answers no longer say locations rotate. |
| `/services` | Kept, trimmed | Leads with the systems-layer line. The public four-step offer ladder is gone. |
| `/updates/` and 11 posts | Kept, edited | "Review" was not "cut". Stories stay, including the $270K and $1,000 pieces. Voice edited. See copy notes. |
| `/privacy`, `/terms` | Kept | Legal text kept. Creating Value LLC address unchanged. |
| `/unsubscribe` | Kept | Page returns 200. POST `/api/unsubscribe` adds `WAB-Unsubscribed`. |
| `/404` | Kept | |
| `/clicky-test` | Kept, unlinked | Not in the nav, sitemap, or llms.txt. |
| `/locations/` and 6 area pages | 301 to the meetup page | "Cut or review." Every December room on file is Germantown, and "rotating locations" is banned. |
| `/org-chart` | 301 to `/about` | "Cut or review." It listed Scott seven times. |
| `/rebecca` | 301 to `/` | Cut. |
| `/workshops` | 301 to `/` | Cut. |
| `/quiz` | 301 to `/contact` | "Review." No file says the page is wanted. The Worker still accepts a quiz-shaped POST if something sends one. |
| `/build-with-me` | 301 to `/contact` | Same review call as the quiz. |
| Old monthly event URLs | 301 to the meetup page | The old `_redirects` entries, plus the root Feb 2026 file. |
| Staff training | Not added | Cart is closed. |

The 301 map lives in `src/lib/redirects.mjs`. The Worker uses it. `public/_redirects` is generated from the same map at build time.

## Integrations

| Integration | Status |
|---|---|
| `POST /api/submit` | Ported from `functions/api/submit.js` into `worker/api.js`. Same GHL v2 upsert, same body fields. Tags are sent exactly as the page built them. Tag case is still `WAB-`. |
| RSVP tags | `WAB-Website-Lead`, `WAB-Meetup-Attendee`, `WAB-Newsletter`, one tag per checked date (`WAB-2026-12-10-Germantown`), `WAB-Notify-Future-Meetups` if checked. Source `WeAddBots Website - Event RSVP`. Custom field IDs unchanged. Verified in a browser by intercepting the POST. |
| Contact tags | `WAB-Website-Lead`, `WAB-Contact`, plus the inquiry value. The visible label "Free 20-Minute Discovery" still submits the value `Free AI Assessment`, which is what the live form does. Source `WeAddBots Website - Contact`. Verified the same way. |
| Newsletter tags | `WAB-Website-Lead`, `WAB-Newsletter`. Source `WeAddBots Website - Newsletter`. Verified. |
| Quiz, workshop, Build With Me tags | Pages are not on the site. The Worker does not special-case tags, so a POST with those tags would still be forwarded. Nothing in the UI sends them. |
| `companyName` | The contact form still puts `companyName` on the payload. The Worker still drops it, matching the Pages function. |
| Legacy `submit-rsvp.js` (GHL v1) | Not ported. No live page used it. |
| `POST /api/unsubscribe` | Ported. Adds `WAB-Unsubscribed`. Removes `WAB-Newsletter` and `WAB-Meetup-Attendee`. Unknown emails still get a success JSON body, same as today. |
| `GET /unsubscribe` | 200. Needs `?email=` or the page shows the error state. |
| Google appointment embed | Same iframe URL on `/contact#book-a-call`. |
| `meetup-events.json` | Canonical file stays at the repo root. The build copies it to `/meetup-events.json`. |
| Next meetup rule | Earliest event whose status is `scheduled` or legacy `confirmed`, with `date_iso` >= today in America/Chicago. On Dec 10, 2026 that is Dec 10, then Dec 17, then Dec 29. Nov 23 and the Dec 21 TBA card are not rendered. |
| Stable markers | `#next-meetup-banner`, `#next-meetup-line`, `<!-- meetup-upcoming-cards:start -->` / `end`, `.date-card.next-up`, `.next-badge`, checkbox `value` = the GHL tag id. |
| JSON-LD time zone | `America/Chicago` for that date. Dec 10, 2026 is `2026-12-10T09:15:00-06:00` through `09:45:00-06:00`. July dates resolve to `-05:00`. Covered by `scripts/meetup.test.mjs`. |
| Clicky `101500449` | Deferred `clicky.init` on every page. Goals: `Event RSVP Submitted`, `Contact Form Submitted`, `Newsletter Signup` (this is what the live homepage fired). `/clicky-test` can still fire `Test Goal`. |
| GA4 `G-WCKLX73V4P` | Deferred gtag. `phone_click` and `email_click` on tel and mailto links. Form events: `generate_lead`, `event_rsvp`, `sign_up`. |
| Search Console | Meta tag `xFCfYJuYONf_4o6qTULFYZXpc1ql5Y3caBYB3CEHSKg` and `googlec17e738ea5afaa92.html`. |
| `sitemap.xml` | Generated. Kept public pages only. No quiz, locations, Rebecca, workshops, org chart, events index, or clicky test. |
| `robots.txt` | This preview disallows every crawler. `public/robots.production.txt` is the live allow-list, including AI crawlers, for a later public build. |
| `llms.txt` | Rewritten. No Rebecca, no Page Robbins, no Drop The Strap, no rotating locations. |
| Preview noindex | `<meta name="robots" content="noindex, nofollow">` on every page, `X-Robots-Tag: noindex, nofollow` from the Worker, and `robots.txt` `Disallow: /`. |
| Images | Committed under `public/`. No hotlinks to the live site. |

`GHL_API_KEY` and `GHL_LOCATION_ID` are Worker secrets. This build does not contain them and did not read them.

## Broken links on the live site

Checked Dec 10, 2026 against the 33 URLs in `https://www.weaddbots.com/sitemap.xml`, plus every same-site `href` and `src` on those pages.

No broken internal link (HTTP 404) turned up.

Notes that are not 404s:

- Terms say "You may view our anti-Spam policy on this website." There is no anti-spam page and no link. I left the sentence because it is legal text.
- `GET /api/submit` on the live site returns 404. The route only accepts POST. Same here: GET returns 405.
- Crunchbase (`sameAs` on the old About schema) returned 403 to a script. A browser may still get the page. I kept the sameAs URL.
- `https://finnious.com/about/` failed one request and returned 200 on retry.

## Copy I changed, and why

Global:

- Removed em dashes, including the AI-question placeholder. It now says "Optional. Helps us tailor the conversation."
- One claim per sentence in the pages I rewrote. Legal text was not restated.
- "Free" stays "free." I did not write "no cost to you."
- No public WAB rates and no package ladder.
- No Rebecca, Page Robbins, Drop The Strap, Lit, or "rotating locations."
- Meetup banner has no discovery CTA.

Home:

- Hero is the positioning line and the supporting line from the guide. The old hero ("Finally, resources your business never dreamed of") is gone.
- The "call this number to hear the receptionist" block is gone. It was the Rebecca pitch without the name. The footer phone `(901) 676-7697` stays, because that is the contact number already on every page.
- The "6 metro-area locations" line is gone.
- Page Robbins is off the community list. GiveCamp, the summit, the meetup, and 10+ years of engineering stay. The GiveCamp LinkedIn quote stays, word for word.
- The three update cards stay: the $1,000 laptop, the 241-page audit, and the $270K inventory story.

About:

- Page Robbins section and badge removed.
- "They cost a fraction of what you'd pay a human" removed. That was a price claim.
- "Army of 10,000" stays as a question.
- Workshop link removed. The Google Drive handouts link stays.
- Auburn, GiveCamp, the summit, and 10+ years stay.

Services:

- Opens with the systems-layer line instead of a service menu title.
- The named paid "Discovery Session" step is gone. Paid work is "scoped privately," usually a sprint, not a retainer.
- The 60-second lead example, the 2.5 hours to 4 minutes inventory example, and the tool list stay. They were already on the live page.

FAQ:

- Four Rebecca questions removed.
- Meetup location answer now points at the meetup page and says the upcoming rooms on file are Congregation Coffee, Germantown.
- "Lower cost" in the developer comparison was dropped. The speed claim stays.

Meetup:

- Who should come: see the question below. I did not have a finished paragraph in section 9, so I used the lines the guide and brief already locked.
- "You don't need to be using AI already" is gone.
- Date cards render only from the JSON rule above.

Updates:

- Each post was shortened and the em dashes removed. The facts below were kept. I did not add clients, numbers, or quotes.
- $270K title, $270K+ inventory, and the body's $272,915+ figure stay.
- $1,000 laptop stays, including the $300 to $500 cloud-only comparison that the post uses to explain that purchase. Those are hardware prices in Scott's story, not WAB rates.
- "For under two dollars" in the 241-page post was removed. That is a price, and it is not one of the two figures Scott said to keep.
- Origin story no longer calls rotating locations a good decision. It still lists the areas people had attended by early 2026, because that is what the post said happened.
- Schema and content posts stay, framed as stories of a pipeline. They do not say WeAddBots sells SEO or "get found online."

## Checks

- `npm run check` (meetup dates, offsets, redirects, banned phrases).
- `npm run build` completes. 23 routes.
- `wrangler deploy --dry-run` bundles the Worker (7 KB) and sees the asset directory.
- Browser: desktop 1440 and mobile 390 full-page screenshots of every page, plus the open mobile menu. Saved under the agent artifacts folder `screenshots/`.
- Browser: newsletter, contact, and RSVP posts were intercepted. Tag lists matched the live site.
- `wrangler dev --local`: `/`, `/contact`, and `/unsubscribe` return 200 with `X-Robots-Tag: noindex, nofollow`. `/robots.txt` is `Disallow: /`. `/rebecca` and `/events/` return 301. Event JSON-LD for Dec 10 is `-06:00`. `GET /api/submit` returns 405. A POST with no name returns 400.

## Deploy

This environment is not logged into Cloudflare (`wrangler whoami` says to run `wrangler login`). I did not deploy.

To put up a preview that is not the live site:

1. `npx wrangler login` on an account that is not the production Pages project.
2. `npx wrangler secret put GHL_API_KEY` and `npx wrangler secret put GHL_LOCATION_ID` on the Worker `weaddbots-grok`.
3. `npm run deploy` (`npm run build` then `wrangler deploy`).
4. Confirm the workers.dev URL sends `X-Robots-Tag: noindex, nofollow` and that `robots.txt` is `Disallow: /`.

Do not add this Worker as a route on weaddbots.com. Do not change the Pages project that tracks `main`.

Local preview of the static build: `npm run build && npm run preview` (port 4321). That server does not run the Worker, so API routes and the robots header are absent there. Use `npx wrangler dev --local` after a build to exercise those.

## Questions for Scott

1. Who should come: section 9 did not include a finished paragraph. I used three sentences: "The room is open to anyone using AI at work, not just owners." "This is for operators already using AI, not a 101." "Bring what you used AI for this week." Is that the wording you meant?
2. Quiz and Build With Me are 301s to `/contact`. Say if either page should come back, including unlinked.
3. Location pages and the org chart are cut. Say if Germantown should stay as its own page.
4. All 11 updates stayed, including the schema and content-audit posts. Say if those should come off the public site.
5. I dropped "for under two dollars" from the 241-page story. Say if that sentence stays.
6. The laptop story still mentions a $300 to $500 machine as the cloud-only alternative to the $1,000 machine. Say if only the $1,000 figure should remain.
7. The inventory story still includes $272,915+ next to the $270K title. Say if the body figure should become $270K only.
8. Should `/api/submit` start forwarding `companyName`? Today it does not.
9. The discovery option still tags `Free AI Assessment`. The label reads "Free 20-Minute Discovery." Leave the tag alone?
10. Terms mention an anti-spam policy page that does not exist. Leave the sentence, or do you want that page written?
11. The homepage no longer offers a phone demo of an AI receptionist. The footer phone stays. Confirm that cut.
