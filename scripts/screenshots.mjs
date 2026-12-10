// Full-page screenshots of every built page at 1440px (desktop) and 390px (mobile).
// Usage: node scripts/screenshots.mjs [baseUrl] [outDir]
// Default base URL is the static preview server started by this script (serves ./dist).
import { chromium } from 'playwright';
import { createServer } from 'node:http';
import { readFile, stat, mkdir, readdir } from 'node:fs/promises';
import { join, extname, resolve } from 'node:path';

const DIST = resolve('dist');
const OUT = resolve(process.argv[3] || '_screenshots');
let base = process.argv[2];

const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.woff2': 'font/woff2', '.woff': 'font/woff', '.json': 'application/json', '.txt': 'text/plain', '.xml': 'application/xml' };

async function exists(p) { try { return (await stat(p)).isFile(); } catch { return false; } }

// Minimal static server that mimics Cloudflare's html_handling: /about -> about.html, /updates/ -> updates/index.html.
function serve() {
  return new Promise((ok) => {
    const srv = createServer(async (req, res) => {
      const u = new URL(req.url, 'http://x');
      let p = decodeURIComponent(u.pathname);
      const candidates = p.endsWith('/') ? [join(DIST, p, 'index.html')] : [join(DIST, p), join(DIST, p + '.html'), join(DIST, p, 'index.html')];
      for (const c of candidates) {
        if (await exists(c)) {
          res.writeHead(200, { 'Content-Type': TYPES[extname(c)] || 'application/octet-stream' });
          return res.end(await readFile(c));
        }
      }
      if (p.startsWith('/api/')) { res.writeHead(200, { 'Content-Type': 'application/json' }); return res.end('{"success":true}'); }
      res.writeHead(404, { 'Content-Type': 'text/html' });
      res.end(await readFile(join(DIST, '404.html')).catch(() => 'Not found'));
    });
    srv.listen(0, () => ok(srv));
  });
}

async function htmlPages(dir, prefix = '') {
  const out = [];
  for (const e of await readdir(dir, { withFileTypes: true })) {
    if (e.name.startsWith('_') || e.name === 'img') continue;
    if (e.isDirectory()) out.push(...(await htmlPages(join(dir, e.name), `${prefix}/${e.name}`)));
    else if (e.name.endsWith('.html') && !e.name.startsWith('google')) {
      if (e.name === 'index.html') out.push(`${prefix}/`);
      else out.push(`${prefix}/${e.name.replace(/\.html$/, '')}`);
    }
  }
  return out.sort();
}

const srv = base ? null : await serve();
if (!base) base = `http://localhost:${srv.address().port}`;
const pages = await htmlPages(DIST);
await mkdir(OUT, { recursive: true });

// Set CHROMIUM_PATH to reuse an already-installed Chrome/Chromium instead of `playwright install`.
const browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
const viewports = [
  { name: 'desktop', width: 1440, height: 900 },
  { name: 'mobile', width: 390, height: 844, isMobile: true, deviceScaleFactor: 1 },
];
for (const vp of viewports) {
  const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height }, isMobile: !!vp.isMobile, deviceScaleFactor: vp.deviceScaleFactor || 1 });
  // Keep analytics out of screenshots and out of real reports.
  await ctx.route(/googletagmanager|getclicky|google-analytics/, (r) => r.abort());
  const page = await ctx.newPage();
  for (const p of pages) {
    const slug = p === '/' ? 'home' : p.replace(/^\//, '').replace(/\/$/, '-index').replace(/\//g, '__');
    await page.goto(base + p, { waitUntil: 'networkidle' });
    // Scroll through so lazy images load before the full-page capture.
    await page.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 600) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 60)); } window.scrollTo(0, 0); });
    await page.waitForLoadState('networkidle');
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: join(OUT, `${slug}--${vp.name}.png`), fullPage: true });
    console.log(`${vp.name} ${p}`);
  }
  await ctx.close();
}
await browser.close();
srv?.close();
