# WeAddBots test rebuild (Claude build)

Branch: `rebuild/claude-test`. Built Dec 10, 2026 (CT) from `_brief/BRIEF.md`, the approved brand style guide (`_brief/brand-style-guide-2026-12-09.md`) and the brand brief (`_brief/brand-brief-2026-12-09.md`).

Nothing was deployed. Nothing on `main`, the live weaddbots.com Cloudflare Pages project or GoHighLevel was touched. No form was submitted to GHL during testing.

---

## 1. What I built

- **Stack:** Astro 7 (static output) and Tailwind CSS 4, deployed as a Cloudflare Worker with static assets. Worker name: `weaddbots-claude` (`wrangler.jsonc`).
- **Design system:** every token from guide section 3 is a Tailwind theme value in `src/styles/global.css`. That includes the gray hex values, pinned because Tailwind 4's default grays differ.
- **Fonts:** Manrope 700/800 for headings and the wordmark, Source Sans 3 400/600 for body text. Both are self-hosted through `@fontsource`, with `font-display: swap` and only those weights.
- **Wordmark:** text "WeAddBots" in Manrope 800, defined once in `src/components/Wordmark.astro`. To swap in a real logo later, edit that one file. The favicon "W" (`public/favicon.svg`) is unchanged.
- **Buttons:**
  - Primary: teal `#00ABC7` with ink `#232121` text. Hover shows a navy outline, and the fill is not darkened.
  - Secondary: navy outline on white.
  - On dark bands: the primary stays the same, and the secondary becomes a white outline.
- **Calls to action:**
  - Primary: "Book a free 20-minute discovery" goes to `/contact`. In the header and mobile menu it reads "Book 20 Minutes".
  - Secondary: "RSVP for the meetup" goes to `/events/memphis-ai-meetup`.
  - The pair is defined once in `src/components/CtaPair.astro`.
- **Next-meetup banner:** sits above the sticky header on every page except `/unsubscribe`. It is RSVP only, with no discovery CTA.
- **Meetup data:** everything comes from the repo-root `meetup-events.json` at build time. That covers the banner, the locked "Next:" line, the date cards, the Event JSON-LD, the quick-details card, the FAQ answer and `llms.txt`.
- **Header nav:** Events, About, Newsletter, Contact, plus the primary button (guide section 6).
- **Footer:**
  - Ink background with gray-400 text.
  - No Rebecca link and no links to cut pages.
  - The bottom row has © 2026 Creating Value LLC, Privacy Policy, Terms of Service, Sitemap and LLMs.txt.
- **FAQs:** they use native `<details>`, so they work without JavaScript and are keyboard accessible. Each FAQ also emits FAQPage JSON-LD.
- **Accessibility:**
  - Skip link, labelled form fields and `aria-live` style status regions.
  - A 3 px teal focus ring at 2 px offset, switched to a navy ring on teal buttons.
  - 44 px minimum tap targets.
- **Helper scripts:**
  - `scripts/check-copy.mjs` scans the built site for brand-rule violations: em dashes, Rebecca, Page Robbins, "rotating", avoid-list words, "no cost to you", beginner framing and public rates.
  - `scripts/check-links.mjs` checks that every internal link resolves.
  - `scripts/screenshots.mjs` takes Playwright screenshots of every page.

### How to run it

```bash
npm install
npm run build              # astro build -> dist/
node scripts/check-copy.mjs
node scripts/check-links.mjs
npm run preview            # wrangler dev: Worker + assets + _redirects + _headers on :8787
npm run screenshots        # writes _screenshots/ (set CHROMIUM_PATH to reuse an installed Chrome)
```

Note for this particular Windows machine: `npm run` and `npx` fail because cmd.exe can't find `node` (a PATH quirk on this box, not the project). npm postinstall scripts hit the same problem, so I installed with `--ignore-scripts` and ran the esbuild and workerd install scripts by hand. Calling the tools directly works: `node node_modules/astro/bin/astro.mjs build` and `node node_modules/wrangler/bin/wrangler.js dev`.

---

## 2. Page map vs the live site

I applied guide section 7 as written, as Scott approved. Where section 7 said "Review" or "Cut or review", I had to make a call. Those calls are marked **(my call)** and are repeated as questions in section 6.

| Live URL | Rebuild | Notes |
|---|---|---|
| `/` | **Kept** | Leads with the systems-layer line. Discovery is primary and RSVP secondary. |
| `/contact` | **Kept** | The Google appointment embed (same schedule URL) now sits first, with the contact form below. |
| `/events/memphis-ai-meetup` | **Kept (core)** | Stale cards removed. Dates come from JSON. "Rotating" wording removed. New "Who should come?" copy. |
| `/events/` | **Merged** | 301 to `/events/memphis-ai-meetup`. |
| `/about` | **Kept, edited** | Page Robbins section and badge removed. Org-chart link removed. Workshops link removed. |
| `/newsletter` | **Kept** | |
| `/faq` | **Kept, edited** | Rebecca section removed. "Rotating locations" removed. |
| `/services` | **Kept, trimmed** | See section 5. The public offer ladder and the invented-looking example stats are gone. |
| `/updates/` | **Kept** | Hub lists the 6 kept posts. |
| `/updates/dedicated-ai-agent-laptop` | **Kept** | $1,000 figure kept, as Scott approved. |
| `/updates/inventory-intelligence-case-study` | **Kept** | $270K figure kept, as Scott approved. |
| `/updates/meetup-origin-story` | **Kept, edited** | "Rotating" and beginner lines removed. |
| `/updates/ai-blood-work-analysis` | **Kept** | Em dashes only. |
| `/updates/ai-nonprofit-grant-writing` | **Kept** | Em dashes only. |
| `/updates/ai-healthcare-insurance` | **Kept** | Em dashes only. |
| `/updates/content-audit-case-study` | **Cut (my call)** | 301 to `/updates/`. SEO or content case study (guide: avoid SEO framing). |
| `/updates/schema-audit-case-study` | **Cut (my call)** | 301 to `/updates/`. Same reason. |
| `/updates/schema-pipeline-case-study` | **Cut (my call)** | 301 to `/updates/`. Same reason. |
| `/updates/ai-website-overhaul-case-study` | **Cut (my call)** | 301 to `/updates/`. Same reason ("ran 3 SEO audits"). |
| `/locations/` and 6 area pages | **Cut (my call)** | 301 to `/events/memphis-ai-meetup`. Every December room is Germantown. |
| `/rebecca` | **Cut** | 301 to `/`. |
| `/workshops` | **Cut** | 301 to `/events/memphis-ai-meetup`. |
| `/quiz` | **Cut (my call)** | 301 to `/contact`. The `/api/submit` support for its tags stays. |
| `/build-with-me` | **Cut (my call)** | 301 to `/about`. The `/api/submit` support for its tags stays. |
| `/org-chart` | **Cut (my call)** | 301 to `/about`. |
| `/clicky-test` | **Cut** | 301 to `/`. |
| `/privacy`, `/terms` | **Kept** | Ported word for word. Same as live: `noindex, follow` in production and left out of the sitemap. |
| `/unsubscribe` | **Kept** | Returns 200 and calls `/api/unsubscribe`. |
| `/404` | **Kept** | Served by Cloudflare `not_found_handling: 404-page`. |
| `/events/memphis-ai-meetup-*-2026`, `/memphis-ai-meetup-feb-2026` | **301s kept** | From the live `_redirects`. |
| Staff training | **Not added** | The cart is closed. |

All 301s live in `public/_redirects`. I tested them locally with `wrangler dev`, and every rule above returns 301 to the right target.

---

## 3. Integration checklist

| Integration | Status | How |
|---|---|---|
| `/api/submit` (GHL v2 upsert) | ✅ Kept, untested against GHL | `worker/index.js` imports the **unchanged** `functions/api/submit.js` and routes `POST/OPTIONS /api/submit` to it. Tested locally: an empty payload returns 400 "Missing required fields", and OPTIONS returns 204 with CORS. I sent no real submissions on purpose. |
| RSVP tags | ✅ Same | `WAB-Website-Lead`, `WAB-Meetup-Attendee`, `WAB-Newsletter`, the per-date tag (event `id` from JSON, e.g. `WAB-2026-12-10-Germantown`) and `WAB-Notify-Future-Meetups`. Same custom field IDs, same source "WeAddBots Website - Event RSVP", same prefs string format and same event-name value. |
| Contact tags | ✅ Same | `WAB-Website-Lead`, `WAB-Contact` and the inquiry value. Option values are unchanged, including `Free AI Assessment` behind the "Free 20-Minute Discovery" label. Same field IDs, `companyName` and message field. |
| Newsletter tags | ✅ Same | `WAB-Website-Lead`, `WAB-Newsletter` on `/newsletter` and on the home page form. |
| Quiz / Workshops / Build With Me tags | ✅ Function support kept | `submit.js` passes tags through, so nothing is lost. The pages are cut pending Scott. |
| `/api/unsubscribe` (`WAB-Unsubscribed`) | ✅ Kept | Unchanged `functions/api/unsubscribe.js`. Tested locally: an empty payload returns 400 "Missing email". `/unsubscribe` returns 200. |
| Tag case | ✅ Unchanged | Still mixed-case `WAB-`, per Scott's answer 8. |
| Google appointment embed on `/contact` | ✅ Same schedule URL | Loads and shows Dec 2026 slots in Central time. |
| `meetup-events.json` | ✅ Single source | It stays at the repo root, where the flip routine edits it, and is published at `/meetup-events.json`. `src/lib/meetups.ts` maps the schema explicitly: `scheduled` (canonical) and `confirmed` (repo copy) both count as upcoming. Next is the earliest one with date >= today in Central time. A `site_next` id is honored if present. |
| Next-meetup callouts | ✅ Stable hooks | Banner `[data-meetup="banner"]` with `data-next-id`. Locked line `[data-meetup="next-line"]`. Cards between `<!-- meetup-upcoming-cards:start -->` and `<!-- meetup-upcoming-cards:end -->`. Event JSON-LD `#event-YYYY-MM-DD`. |
| Stale date cards | ✅ Fixed | Only `scheduled` or `confirmed` dates >= today are rendered. The "Week of Nov 23" and "Week of Dec 21 TBA" cards are gone. A small client script (`src/scripts/meetup-guard.ts`) also hides past cards and moves the banner forward if a day passes before the next rebuild. |
| JSON-LD time zone | ✅ Fixed | Offsets are computed per date with `Intl` for `America/Chicago`. December dates are `2026-12-10T09:15:00-06:00`, and summer dates get `-05:00`. |
| Clicky 101500449 | ✅ Same | Same deferred `clicky.init` load and noscript pixel. Goals: "Event RSVP Submitted", "Contact Form Submitted", "Newsletter Signup". "Build With Me Submitted" and "Quiz Complete" only fire from the cut pages. |
| GA4 `G-WCKLX73V4P` | ✅ Same | Deferred load. `phone_click` and `email_click` on `tel:`/`mailto:` links. `event_rsvp`, `generate_lead` and `sign_up` on form success. |
| Search Console | ✅ Same | Verification meta tag on `/` (as live) and `public/googlec17e738ea5afaa92.html`. |
| `sitemap.xml` | ✅ Updated | Generated by `src/pages/sitemap.xml.ts`. Kept pages only. |
| `robots.txt` | ✅ Preview disallow | In preview mode it is `Disallow: /`. With `PUBLIC_SITE_MODE=production` it outputs the live rules (AI crawlers allowed, plus Sitemap and LLMsTxt lines). |
| `llms.txt` | ✅ Updated | Generated by `src/pages/llms.txt.ts`. Removed Page Robbins, Rebecca, Drop The Strap, rotating locations and cut pages. Includes the current Next line. |
| `_redirects` | ✅ Kept and extended | `public/_redirects`. Cloudflare Workers static assets read it. |
| Noindex for preview | ✅ All three layers | `<meta name="robots" content="noindex, nofollow">` on every page, `X-Robots-Tag: noindex, nofollow` through the generated `dist/_headers` and also set by the Worker on `/api/*`, and `robots.txt` set to `Disallow: /`. All three switch off together only when built with `PUBLIC_SITE_MODE=production`. |
| AA color failures | ✅ Fixed | See the list below. |

**AA fixes from guide section 3:**
- Primary button and "Next up" badge text is now ink on teal (5.84:1), replacing white on teal.
- Button hover is a navy outline. The fill is no longer darkened to teal-600.
- Links are teal-700 (6.21:1), replacing teal-600.
- The wordmark and nav hover color is teal-700, replacing teal.
- Success messages use success-ink `#166534` on `#F0FDF4`. Errors and the required marker use error-ink `#991B1B`.
- Footer text is gray-400 on ink (6.31:1). The gray-500 footer text is gone.
- The banner label is amber on navy (5.17:1). No teal text appears on navy.

Old flip script: I deleted the old `scripts/update-meetup.js`. It rewrote hard-coded HTML and read the old `confirmed` schema. With this build, the flip routine is: edit `meetup-events.json`, then rebuild and deploy.

---

## 4. Broken links found on the live site

I checked every `href`/`src` in the live repo HTML against the repo files and `_redirects`, plus every external link and every URL in the live `sitemap.xml`, on Dec 10, 2026.

- **No 404s found.** All 33 sitemap URLs return 200. All internal links resolve. All 43 external links respond. IMDb returns 202, which is a bot check, not a broken link.
- **Search Console verification file redirects.** `https://www.weaddbots.com/googlec17e738ea5afaa92.html` returns **308** to the extensionless URL, because Cloudflare strips `.html`. Google's HTML-file verification may not follow that. The meta-tag method still verifies the site. The same behavior will happen on Workers with `auto-trailing-slash`.
- **Links into pages being cut.** Live pages link to `/rebecca` (every footer), `/locations/` (home, FAQ, meetup page), `/org-chart` (home, about) and `/workshops` (about). They work today, but they pointed into content the guide says to remove. The rebuild redirects all of them.
- **Content mismatch (not a dead link):** the Google appointment page is titled "Open Booking" and says **"15 min appointments"**. The site everywhere promises a **20-minute** call.

---

## 5. Copy I changed, and why

Rules applied everywhere: no em dashes, one claim per sentence, "free" (never "no cost to you"), no prices or offer ladder, no Rebecca, Page Robbins or Drop The Strap, no "rotating locations", no beginner framing, and none of the avoid-list words. `scripts/check-copy.mjs` passes on the full build.

**Home**
- **Hero H1:** now the positioning line: "The systems layer between the tools you already pay for and the people who keep your business running." The supporting line, "The right information at the right time to the right person.", sits under it. *Why:* the guide says to lead with the systems-layer line. The old H1 ("Finally, resources your business never dreamed of…") isn't in the voice files.
- **Scott's "Look, most AI pitches…" paragraphs:** kept in a side card titled "Here's the thing." I changed "That's dumb if…" to "That makes no sense if…". I dropped "Nobody does it, because the ROI was never there" because it is an unsupported claim.
- **Removed the "AI receptionist for our sister company, call (901) 676-7697 to hear it" section.** *Why:* that is the Rebecca pitch, which is stealth.
- **Removed "across 6 metro-area locations"** and the **Page Robbins Board Member** badge.
- **The "Scott Finney" link** now goes to `/about` instead of `/org-chart`.
- **"Latest updates":** the content-audit post (cut) is replaced by the meetup origin story.
- **The GiveCamp testimonial is kept as is.** It is existing, attributed copy from LinkedIn and was not invented.
- **FAQ "Is the meetup really free?"** is rewritten without "rotating locations" and without "learning together" (beginner-ish).

**Meetup page**
- **"Who should come?" is new wording**, built from the guide's direction (Scott's answer 6): "Anyone in the Memphis area who uses AI at work. You don't have to own the business. Owners, operators, managers and team members all belong in the room. The room is for people already using AI, so it isn't a 101." *Why:* the old text said "you don't need to be using AI already", which breaks the no-beginner rule, and it read as owner-only.
- **The FAQ "Do I need to know anything about AI?" became "Is this a beginner class?"** The answer is "No. It's a peer group…". *Why:* the old answer ("just started playing with ChatGPT last week") was beginner framing.
- **"Where are the meetups held?"** now uses the venue from the data. The old answer listed six rotating areas.
- **The AI-question field label is now "What did you use AI for this week?"** It used to be "What's your biggest question about AI?". *Why:* this matches the meetup line "Bring what you used AI for this week." **It still writes to the same GHL field.** Flag: if Scott wants the old wording back, it's a one-line change.
- **The placeholder no longer has an em dash.**
- **Header meta:** "Weekly, rotating days/times" and "Rotating Memphis metro locations" became "Coffee and conversation, not a tech event", the actual venue and "Free, always".
- **Hidden GHL value:** the hidden per-date value sent to GHL, "Memphis AI Meetup — Dec 10", still contains an em dash. It is never shown on the page. I kept it byte-identical so any GHL filters or workflows on that field keep matching.

**Contact**
- **Rewritten into short sentences.**
- **"Who's this for?"** now says "Owners and operators with a named pain", per the SOT segmentation.
- **Removed:** "Public surface stays the meetup and this conversation", which was internal language that leaked onto the live page.
- **Removed:** "You pay for results, not for keeping us on the clock", which is a pricing claim.

**About**
- **Removed:** the Page Robbins Adult Day Center card and badge, the "Also the org chart" link, and the `/workshops` link.
- **Removed:** "They cost a fraction of what you'd pay a human", which is a price comparison.
- **Changed:** "Fortune 500 companies spend millions" became "big companies spend millions".
- **Changed:** "Army of 10,000" is now used only as a question, per the guide.

**Services (trimmed)**
- **Removed the "How Engagements Work" three-tier card set** (Free, then Discovery & Strategy "Scoped privately", then Custom Projects "Focused sprint"). *Why:* it is a public offer ladder.
- **Removed the paid "Discovery Session" process step.** Same reason.
- **Removed the "equipment sales company, 40% unanswered" example and the "0 missed leads" stat card.** *Why:* they read as invented numbers with no source on file.
- **Removed the DIY vs WeAddBots vs Large Consulting Firm comparison.** *Why:* a trim, since the guide says the site should lead with the systems layer and not a service menu. Easy to restore if wanted.
- **Kept:** the three services, the 2.5 hours to 4 minutes client figure (it is on the live site), "What we don't do" and the tool list.

**FAQ**
- **Removed** the Rebecca section and the Rebecca sentence in the cost answer.
- **Removed** the "rotating" wording.
- **Removed "30+ business owners have attended so far."** It is a number I couldn't verify against the meetup data.

**Updates posts** (ported by a helper agent, then reviewed by me)
- **Em dashes:** replaced in all posts.
- **Inventory post:** "before they unlock the door" became "before they open the door".
- **Origin story edits:**
  - Removed the "rotating locations turned out to be one of the best decisions" paragraph.
  - Removed the "some just started playing with ChatGPT last week" paragraph (beginner framing).
  - "We meet weekly at rotating locations" became "We meet weekly in the Memphis metro area."
- **Links:** links to cut posts were removed.

**Footer**
- **Changed:** "Get weekly meetup details & AI tips — join the email list" became "Get weekly meetup details and AI tips. Join the email list."
- **Removed:** the Rebecca, Locations, Build With Me and Org Chart links.

**Legal:** privacy and terms are ported word for word. They had no em dashes and no banned names.

---

## 6. Questions for Scott

1. **Discovery call length.** The site says 20 minutes everywhere, but the Google booking page says "15 min appointments". Which is right? Changing the site is a one-line change in `src/lib/site.ts` plus copy, but the calendar should probably be changed instead.
2. **Cut pages I decided on:**
   - **Quiz, Build With Me, Org Chart:** each was "Review" in the guide. I cut all three with 301s. Should any come back?
   - **The six location pages:** I cut them too. Should they come back?
3. **The four SEO-shaped case studies:** content audit, schema audit, schema pipeline and website overhaul. I cut them as Drop-The-Strap-shaped. Should any stay?
4. **"Who should come?" wording** on the meetup page (quoted in section 5). Is this what you want?
5. **RSVP question label:** "What did you use AI for this week?" or the old "What's your biggest question about AI?"? Both write to the same GHL field.
6. **Phone numbers:** the footer and schema use **(901) 676-7697**. The privacy and terms address blocks say **901.878.5916**. Which is correct for each?
7. **Legal pages:**
   - The terms reference an anti-spam policy page that doesn't exist.
   - Neither page gives an email address, even though both tell readers to contact you by email.
   - Privacy mentions logins, passwords and check payments the site doesn't have.
   - Should these be refreshed by whoever owns the legal copy?
8. **Inventory post numbers don't agree with each other.**
   - "Nearly 100 product categories" in the text vs "~15 active subcategories" in the table.
   - "Thirty seconds to a minute" vs "30 to 90 seconds".
   - "Human effort required: Zero" and "runs forever with zero maintenance" are strong claims.
   - OK to keep, or should they be tightened?
9. **Other post claims to confirm:**
   - Grant post: "examples from businesses we work with".
   - Origin story: "30+ total attendees" and the "automated their entire Monday morning" story.
   - Laptop post: the meta description says "no cloud, no API costs", but the body says the machine does both.
10. **Origin story past locations.** It still lists the six past locations as history. Keep or trim?
11. **Contact page order.** I put the booking calendar first and the form second, since the call is the main action. Do you prefer the form first, as on the live site?
12. **The `companyName` field.** `functions/api/submit.js` (unchanged) ignores `companyName`, so the "Business name" field never reaches GHL today. That is a pre-existing gap. Should it be fixed? Fixing it would change what the function writes to GHL, so I didn't touch it.

---

## 7. Deploy needs (not deployed)

The build is deploy-ready. To put it on a preview URL:

1. **Cloudflare account access.** Run `wrangler login` or set `CLOUDFLARE_API_TOKEN` (Workers Scripts: Edit) and `CLOUDFLARE_ACCOUNT_ID`.
2. **Secrets for the forms**, set on the new Worker only:
   ```bash
   npx wrangler secret put GHL_API_KEY
   npx wrangler secret put GHL_LOCATION_ID
   ```
   - Without them, the pages work, but form submits return "Failed to submit to CRM".
   - Use a test GHL sub-account or location if you don't want preview test submissions landing in the real CRM.
3. **Deploy:** run `npm run deploy` (`astro build && wrangler deploy`). This creates the Worker `weaddbots-claude` at `https://weaddbots-claude.<account-subdomain>.workers.dev`. No route or custom domain is configured, so it cannot affect weaddbots.com.
4. **Keep the default `SITE_MODE`, which is preview.** Only build with `PUBLIC_SITE_MODE=production` if Scott approves this build for the real domain. That build:
   - removes noindex from all three layers
   - restores the live `robots.txt`.
5. **Analytics:** Clicky and GA4 run on the preview too and will log preview traffic. If that matters, add a hostname filter in GA4 and Clicky, or remove `<Analytics />` from `BaseLayout.astro` for the preview.
6. **Meetup flip routine:** point it at `meetup-events.json` in this repo, then rebuild and deploy. There is no HTML to patch any more. The stale-date guard covers the gap between a meetup passing and the next deploy.

---

## 8. Repo layout

```
astro.config.mjs        Astro config + _headers generator (noindex in preview)
wrangler.jsonc          Worker "weaddbots-claude": assets from ./dist, /api/* to worker
worker/index.js         Routes /api/submit and /api/unsubscribe to functions/api/*.js (unchanged)
functions/api/          Original Pages Functions (submit, unsubscribe, legacy submit-rsvp)
meetup-events.json      Single source for every next-meetup callout
src/lib/site.ts         Constants, CTA labels, GHL field IDs, preview/production switch
src/lib/meetups.ts      Schema mapping, Next logic, Central-time offsets
src/lib/schema.ts       JSON-LD helpers (Organization, Person, Event, FAQ, breadcrumbs)
src/components/         Wordmark, MeetupBanner, Header, Footer, CtaPair, CtaBand, Faq, forms
src/pages/              Every kept page, plus robots.txt, sitemap.xml, llms.txt, meetup-events.json
public/                 Images (committed, nothing hotlinked), favicon, GSC file, _redirects
scripts/                check-copy, check-links, screenshots
_screenshots/           36 full-page PNGs: every page at 1440px and 390px
```

Untouched from the old repo: `DEPLOYMENT-GUIDE.md` (describes the old Pages site), `linkedin-content.md` and `mnt/`.
