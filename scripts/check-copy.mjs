// Scans built output (dist/) for brand-rule violations in anything a visitor, crawler or LLM can read:
// visible text, meta tags, alt text, JSON-LD, llms.txt, robots.txt, sitemap.
// Usage: node scripts/check-copy.mjs   (run after `astro build`)
import { readFile, readdir } from 'node:fs/promises';
import { join } from 'node:path';

const RULES = [
  [/—|&mdash;/, 'em dash'],
  [/\brebecca\b/i, 'Rebecca'],
  [/page robbins/i, 'Page Robbins'],
  [/drop the strap/i, 'Drop The Strap'],
  [/\brotating\b/i, '"rotating"'],
  [/no cost to you|at no charge/i, '"no cost to you" (say "free")'],
  [/\b(leverag\w*|synerg\w*|unlock\w*|revolutioni[sz]\w*|delv\w*|seamless\w*|robust|utiliz\w*|game-?changer)\b/i, 'avoid-list word'],
  [/excited to announce/i, '"excited to announce"'],
  [/no experience necessary|learn the basics/i, 'beginner framing'],
  [/left behind/i, 'fear framing'],
  [/\$\s?\d+\s*(\/|per)\s*(hr|hour)/i, 'public rate'],
];
// The RSVP checkbox data-name ("Memphis AI Meetup — Dec 10") is a hidden GHL value kept byte-identical on purpose.
const strip = (html) => html.replace(/<script(?![^>]*ld\+json)[\s\S]*?<\/script>/g, '').replace(/\sdata-name="[^"]*"/g, '');

async function walk(dir) {
  const out = [];
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) { if (e.name !== '_astro' && e.name !== 'img') out.push(...(await walk(p))); }
    else if (/\.(html|txt|xml)$/.test(e.name)) out.push(p);
  }
  return out;
}

let problems = 0;
for (const f of await walk('dist')) {
  const text = strip(await readFile(f, 'utf8'));
  for (const [re, name] of RULES) {
    const g = new RegExp(re.source, re.flags.includes('g') ? re.flags : re.flags + 'g');
    for (const m of text.matchAll(g)) {
      problems++;
      const ctx = text.slice(Math.max(0, m.index - 60), m.index + 60).replace(/\s+/g, ' ');
      console.log(`${f}: ${name}: ...${ctx}...`);
    }
  }
}
console.log(problems ? `\n${problems} issue(s) found.` : 'Copy check passed: no rule violations in dist/.');
process.exit(problems ? 1 : 0);
