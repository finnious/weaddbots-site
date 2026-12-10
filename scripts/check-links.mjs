// Verifies every internal href/src in dist/ resolves to a built file (or a _redirects rule).
// Usage: node scripts/check-links.mjs
import { readFile, readdir, stat } from 'node:fs/promises';
import { join } from 'node:path';

const exists = async (p) => { try { return (await stat(p)).isFile(); } catch { return false; } };
async function walk(d) {
  const o = [];
  for (const e of await readdir(d, { withFileTypes: true })) {
    const p = join(d, e.name);
    if (e.isDirectory()) o.push(...(await walk(p)));
    else if (e.name.endsWith('.html')) o.push(p);
  }
  return o;
}
let bad = 0;
const seen = new Set();
for (const f of await walk('dist')) {
  const html = await readFile(f, 'utf8');
  for (const m of html.matchAll(/(?:href|src|srcset)="(\/[^"#?\s]*)/g)) {
    const u = m[1];
    if (u.startsWith('//') || seen.has(u)) continue;
    seen.add(u);
    const base = join('dist', u);
    const ok = u.endsWith('/') ? await exists(join(base, 'index.html')) : (await exists(base)) || (await exists(base + '.html'));
    if (!ok) { bad++; console.log(`BROKEN ${u}  (first seen in ${f})`); }
  }
}
console.log(bad ? `${bad} broken internal link(s).` : `All ${seen.size} internal links resolve.`);
process.exit(bad ? 1 : 0);
