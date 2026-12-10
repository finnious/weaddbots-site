import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import { cpSync, writeFileSync } from 'node:fs';
import { redirects } from './src/lib/redirects.mjs';

function syncPublicFiles() {
  return {
    name: 'sync-public-files',
    hooks: {
      'astro:config:setup'() {
        cpSync('meetup-events.json', 'public/meetup-events.json');
        const lines = [
          '# Generated from src/lib/redirects.mjs',
          '# The Worker applies the same map. This file is here if a Pages-style host reads _redirects.',
          ...Object.entries(redirects).flatMap(([from, to]) => [
            `${from}  ${to}  301`,
            `${from}/  ${to}  301`,
          ]),
          '',
        ];
        writeFileSync('public/_redirects', lines.join('\n'));
      },
    },
  };
}

export default defineConfig({
  site: 'https://www.weaddbots.com',
  integrations: [syncPublicFiles()],
  vite: {
    plugins: [tailwindcss()],
  },
});
