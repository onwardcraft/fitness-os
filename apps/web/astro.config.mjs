// @ts-check
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

const root = dirname(fileURLToPath(import.meta.url));
const exercises = JSON.parse(readFileSync(join(root, 'src/data/exercises.json'), 'utf8'));
const enriched = new Set(Object.keys(JSON.parse(readFileSync(join(root, 'src/data/exercises-content.json'), 'utf8'))));
const thinExercises = new Set(exercises.filter((e) => !enriched.has(e.slug)).map((e) => e.slug));

/** @param {string} page */
const sitemapFilter = (page) => {
  const u = page.replace(/\/$/, '');
  if (u.endsWith('/waitlist')) return false;
  if (u.includes('/community')) return false;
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
  redirects: {
    '/waitlist': { destination: 'https://app.nishaana.com/', status: 301 },
    '/programs/push-pull-legs': { destination: '/programs/push-pull-legs-guide/', status: 301 },
    '/compare/hevy-alternative': { destination: '/compare/nishaana-vs-hevy/', status: 301 },
    '/compare/strong-alternative': { destination: '/compare/nishaana-vs-strong/', status: 301 },
    '/compare/fitbod-alternative': { destination: '/compare/nishaana-vs-fitbod/', status: 301 },
    '/compare/jefit-alternative': { destination: '/compare/nishaana-vs-jefit/', status: 301 },
    '/compare/boostcamp-alternative': { destination: '/compare/nishaana-vs-boostcamp/', status: 301 },
    '/glossary/amrap-2': { destination: '/glossary/amrap/', status: 301 },
    '/glossary/conditioning-2': { destination: '/glossary/conditioning-bodybuilding/', status: 301 },
    '/glossary/muscle-up-2': { destination: '/glossary/bar-muscle-up/', status: 301 },
    '/glossary/pistol-squat-2': { destination: '/glossary/pistol-squat/', status: 301 },
  },
  build: { inlineStylesheets: 'auto' },
});
