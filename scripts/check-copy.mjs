import { readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';

const roots = ['src', 'public', 'worker'];
const banned = [
  ['\u2014', 'em dash'],
  ['&mdash;', 'em dash entity'],
  ['Rebecca', 'Rebecca'],
  ['Page Robbins', 'Page Robbins'],
  ['Drop The Strap', 'Drop The Strap'],
  ['rotating locations', 'rotating locations'],
  ['Rotating locations', 'Rotating locations'],
  ['no cost to you', 'no cost to you'],
  ['at no charge', 'at no charge'],
];

function walk(dir, files = []) {
  for (const entry of readdirSync(dir)) {
    const full = path.join(dir, entry);
    const stat = statSync(full);
    if (stat.isDirectory()) walk(full, files);
    else if (/\.(astro|mjs|js|css|txt|html|ts|xml)$/.test(entry)) files.push(full);
  }
  return files;
}

const hits = [];
for (const root of roots) {
  for (const file of walk(root)) {
    const text = readFileSync(file, 'utf8');
    for (const [needle, label] of banned) {
      if (text.includes(needle)) hits.push(`${file}: ${label}`);
    }
  }
}

if (hits.length) {
  console.error(hits.join('\n'));
  process.exit(1);
}
console.log('copy check passed');
