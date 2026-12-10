import { mkdirSync } from 'node:fs';
import path from 'node:path';
import puppeteer from 'puppeteer-core';

const base = process.env.BASE_URL || 'http://127.0.0.1:4321';
const out = process.env.SHOT_DIR || '/opt/cursor/artifacts/screenshots';
mkdirSync(out, { recursive: true });

const paths = [
  '/',
  '/contact',
  '/events/memphis-ai-meetup',
  '/about',
  '/newsletter',
  '/faq',
  '/services',
  '/privacy',
  '/terms',
  '/unsubscribe',
  '/updates',
  '/updates/dedicated-ai-agent-laptop',
  '/updates/content-audit-case-study',
  '/updates/inventory-intelligence-case-study',
  '/updates/schema-audit-case-study',
  '/updates/schema-pipeline-case-study',
  '/updates/ai-website-overhaul-case-study',
  '/updates/meetup-origin-story',
  '/updates/ai-blood-work-analysis',
  '/updates/ai-healthcare-insurance',
  '/updates/ai-nonprofit-grant-writing',
  '/404',
  '/clicky-test',
];

function slug(urlPath) {
  if (urlPath === '/') return 'home';
  return urlPath.replace(/^\//, '').replace(/\//g, '__');
}

const browser = await puppeteer.launch({
  executablePath: '/usr/bin/google-chrome-stable',
  headless: true,
  args: ['--no-sandbox', '--disable-dev-shm-usage'],
});

const notes = [];

async function shot(page, urlPath, width, label) {
  await page.setViewport({ width, height: width === 390 ? 844 : 900, deviceScaleFactor: 1 });
  const response = await page.goto(base + urlPath, { waitUntil: 'networkidle0', timeout: 30000 });
  const status = response?.status();
  if (status && status >= 400) notes.push(`HTTP ${status} ${urlPath} @ ${width}`);
  const file = path.join(out, `${slug(urlPath)}-${label}.png`);
  await page.screenshot({ path: file, fullPage: true });
  const text = await page.evaluate(() => document.body.innerText);
  if (text.includes('\u2014')) notes.push(`em dash visible ${urlPath}`);
  if (/Rebecca|Page Robbins|rotating locations/i.test(text)) notes.push(`banned phrase ${urlPath}`);
  return file;
}

for (const urlPath of paths) {
  const page = await browser.newPage();
  await shot(page, urlPath, 1440, 'desktop');
  await shot(page, urlPath, 390, 'mobile');
  await page.close();
  console.log('shot', urlPath);
}

const page = await browser.newPage();
await page.setViewport({ width: 390, height: 844 });
await page.goto(base + '/', { waitUntil: 'networkidle0' });
await page.click('#menu-btn');
await page.screenshot({ path: path.join(out, 'home-mobile-menu.png'), fullPage: true });

async function assertPost(urlPath, setup, check) {
  const p = await browser.newPage();
  await p.setRequestInterception(true);
  let body = null;
  p.on('request', (req) => {
    if (req.url().includes('/api/submit') && req.method() === 'POST') {
      body = JSON.parse(req.postData());
      req.respond({ status: 200, contentType: 'application/json', body: JSON.stringify({ success: true, contactId: 'test' }) });
    } else req.continue();
  });
  await p.goto(base + urlPath, { waitUntil: 'networkidle0' });
  await setup(p);
  await p.waitForFunction(() => document.querySelector('[data-success]:not([hidden]), #contact-success:not([hidden]), #rsvp-success:not([hidden])'));
  check(body);
  await p.close();
}

await assertPost('/newsletter', async (p) => {
  await p.type('#newsletter-page-form-name', 'Ada');
  await p.type('#newsletter-page-form-email', 'ada@example.com');
  await p.click('#newsletter-page-form button[type="submit"]');
}, (body) => {
  if (JSON.stringify(body.tags) !== JSON.stringify(['WAB-Website-Lead', 'WAB-Newsletter'])) {
    notes.push('newsletter tags ' + JSON.stringify(body.tags));
  }
  if (body.source !== 'WeAddBots Website - Newsletter') notes.push('newsletter source ' + body.source);
});

await assertPost('/contact', async (p) => {
  await p.type('#first_name', 'Ada');
  await p.type('#email', 'ada@example.com');
  await p.select('#inquiry-type', 'Free AI Assessment');
  await p.click('#contact-form button[type="submit"]');
}, (body) => {
  const tags = body.tags.join('|');
  if (tags !== 'WAB-Website-Lead|WAB-Contact|Free AI Assessment') notes.push('contact tags ' + tags);
});

await assertPost('/events/memphis-ai-meetup', async (p) => {
  await p.click('input[value="WAB-2026-12-10-Germantown"]');
  await p.click('#notify_future');
  await p.type('#rsvp-first', 'Ada');
  await p.type('#rsvp-email', 'ada@example.com');
  await p.type('#ai_question', 'How do you keep humans in the loop?');
  await p.click('#rsvp-form button[type="submit"]');
}, (body) => {
  const expected = ['WAB-Website-Lead', 'WAB-Meetup-Attendee', 'WAB-Newsletter', 'WAB-2026-12-10-Germantown', 'WAB-Notify-Future-Meetups'];
  if (JSON.stringify(body.tags) !== JSON.stringify(expected)) notes.push('rsvp tags ' + JSON.stringify(body.tags));
  if (body.source !== 'WeAddBots Website - Event RSVP') notes.push('rsvp source ' + body.source);
});

await browser.close();
if (notes.length) {
  console.error(notes.join('\n'));
  process.exit(1);
}
console.log('screenshots and form payloads ok');
