// @ts-check
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { GLOSSARY_BING_ONLY, isBlockedForGoogleOnly, isPruned } from './src/seo/prune.mjs';

const root = dirname(fileURLToPath(import.meta.url));
const exercises = JSON.parse(readFileSync(join(root, 'src/data/exercises.json'), 'utf8'));
const enriched = new Set(Object.keys(JSON.parse(readFileSync(join(root, 'src/data/exercises-content.json'), 'utf8'))));
const thinExercises = new Set(exercises.filter((e) => !enriched.has(e.slug)).map((e) => e.slug));

/** @param {string} page */
const sitemapFilter = (page) => {
  const u = page.replace(/\/$/, '');
  if (u.endsWith('/waitlist')) return false;
  if (u.includes('/community')) return false;
  if (isPruned(u)) return false;
  // Hidden from Google, so kept out of the main sitemap; listed in sitemap-bing.xml.
  if (isBlockedForGoogleOnly(new URL(u).pathname)) return false;
  // Pages for gym/coach tools that aren't built yet (noindex in the page).
  if (u.endsWith('/teams') || u.endsWith('/coach-dashboard')) return false;
  // DRAFT: comparison pages are excluded while their competitor claims are unverified.
  if (u.includes('/compare/')) return false;
  const m = u.match(/\/exercises\/([^/]+)$/);
  if (m && thinExercises.has(m[1])) return false;
  return true;
};

/** Not referenced in robots.txt: submit it in Bing Webmaster Tools only. */
const bingSitemap = {
  name: 'bing-sitemap',
  hooks: {
    'astro:build:done': ({ dir }) => {
      const urls = [...GLOSSARY_BING_ONLY]
        .map((slug) => `/glossary/${slug}/`)
        .filter((path) => isBlockedForGoogleOnly(path))
        .map((path) => `<url><loc>https://nishaana.com${path}</loc></url>`);
      writeFileSync(
        new URL('sitemap-bing.xml', dir),
        `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.join('')}</urlset>`,
      );
    },
  },
};

export default defineConfig({
  site: 'https://nishaana.com',
  trailingSlash: 'always',
  integrations: [
    sitemap({
      filter: sitemapFilter,
    }),
    bingSitemap,
  ],
  build: { inlineStylesheets: 'auto' },
});
