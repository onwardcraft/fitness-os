// @ts-check
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { isPruned } from './src/seo/prune.mjs';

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
  // Pages for gym/coach tools that aren't built yet (noindex in the page).
  if (u.endsWith('/teams') || u.endsWith('/coach-dashboard')) return false;
  // DRAFT: comparison pages are excluded while their competitor claims are unverified.
  if (u.includes('/compare/')) return false;
  const m = u.match(/\/exercises\/([^/]+)$/);
  if (m && thinExercises.has(m[1])) return false;
  return true;
};

export default defineConfig({
  site: 'https://nishaana.com',
  trailingSlash: 'always',
  integrations: [
    sitemap({
      filter: sitemapFilter,
    }),
  ],
  build: { inlineStylesheets: 'auto' },
});
