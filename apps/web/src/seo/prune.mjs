// Phase-0 prune list (SEO execution plan, batch FIX, Nov 2026).
// Pages here stay live for users but are `noindex, follow` and left out of the sitemap.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

// Shared by Layout.astro (robots meta) and astro.config.mjs (sitemap filter).

/** Product pages describing features that are not shipped (gate G-TRUTH). Reopen when each ships. */
export const unshippedProductPaths = [
  '/ios-app/',
  '/android-app/',
  '/apple-watch-app/',
  '/coaching/',
  '/integrations/',
  '/analytics/',
  '/careers/',
];

/** Off-core calculators: kept live for users, noindexed to cut crawl load. */
export const offCoreToolPaths = [
  '/tools/bmi-calculator/',
  '/tools/body-frame-calculator/',
  '/tools/caffeine-calculator/',
  '/tools/calories-burned-calculator/',
  '/tools/heart-rate-zone-calculator/',
  '/tools/ideal-weight-calculator/',
  '/tools/running-pace-calculator/',
  '/tools/steps-to-calories-calculator/',
  '/tools/vo2-max-calculator/',
  '/tools/water-intake-calculator/',
];

/**
 * Glossary terms below the demand floor (Nov 2026 audit: 515 definition pages on a
 * 3-month-old domain, ~2,400 words each, almost no clicks). Terms scoring
 * `searchDemand` >= GLOSSARY_DEMAND_FLOOR stay indexed; the rest stay live for users but are
 * noindex,follow and out of the sitemap. Raise the number of indexed terms in batches (<=25 a
 * release) by lowering the floor or adding slugs to GLOSSARY_KEEP as authority grows.
 */
export const GLOSSARY_DEMAND_FLOOR = 4;
/** Slugs to keep indexed regardless of score, e.g. terms that already earn impressions. */
export const GLOSSARY_KEEP = new Set(['peak-week', 'glycogen']);
const glossary = JSON.parse(readFileSync(join(process.cwd(), 'src/data/glossary.json'), 'utf8'));
export const lowDemandGlossaryPaths = glossary
  .filter((t) => t.searchDemand < GLOSSARY_DEMAND_FLOOR && !GLOSSARY_KEEP.has(t.slug))
  .map((t) => `/glossary/${t.slug}/`);

export const prunedPaths = new Set([...unshippedProductPaths, ...offCoreToolPaths, ...lowDemandGlossaryPaths]);

/** @param {string} path a pathname or full URL */
export const isPruned = (path) => {
  const p = path.replace(/^https?:\/\/[^/]+/, '');
  return prunedPaths.has(p.endsWith('/') ? p : `${p}/`);
};
