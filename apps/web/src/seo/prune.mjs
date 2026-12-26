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
export const GLOSSARY_KEEP = new Set(['peak-week', 'glycogen', 'wilks-score']);
/**
 * Below the demand floor for Google, but in Copilot's top cited list (Dec 2026). These get a
 * googlebot-only noindex and are listed in sitemap-bing.xml, not the main sitemap, so Bing can
 * index them. To open one to Google
 * too, move its slug to GLOSSARY_KEEP.
 */
export const GLOSSARY_BING_ONLY = new Set([
  'hip-flexors', 'scapular-retraction', 'specificity', 'lever-system', 'flexion', 'adductors',
  'agonist-muscle', 'ligament', 'agility', 'origin', 'cool-down', 'muscle-belly', 'fartlek',
  'joint-torque', 'latissimus-dorsi', 'active-insufficiency', 'positive-energy-balance',
  'abduction', 'adduction', 'synergist-muscle', 'forearm-flexors', 'calves', 'antagonist-muscle',
  'extension', 'ground-reaction-force', 'moment-arm', 'anaerobic-exercise', 'dragon-flag',
  'insertion', 'abductors', 'medicine-ball-throw', 'macrocycle', 'plantar-flexion', 'microcycle',
  'speed', 'knee-valgus', 'conditioning', 'block-periodization', 'glycolytic-system',
  'closed-kinetic-chain', 'maintenance-phase', 'type-ii-muscle-fiber', 'obliques', 'line-of-pull',
  'gluteus-medius', 'slow-twitch-fiber', 'flexing', 'passive-insufficiency', 'posterior-chain',
  'bro-split', 'satellite-cells', 'stimulus-fatigue-recovery-adaptation', 'steady-state-cardio',
  'deltoid', 'stabilizer-muscle', 'neural-drive', 'tri-set',
]);
const glossary = JSON.parse(readFileSync(join(process.cwd(), 'src/data/glossary.json'), 'utf8'));
export const lowDemandGlossaryPaths = glossary
  .filter((t) => t.searchDemand < GLOSSARY_DEMAND_FLOOR && !GLOSSARY_KEEP.has(t.slug) && !GLOSSARY_BING_ONLY.has(t.slug))
  .map((t) => `/glossary/${t.slug}/`);

/**
 * Off-topic directory sections (4 Nov 2026 execution plan, wk 1-2: "noindex /gyms/ and
 * /influencers/ (off-topic for a workout tracker)"). Every URL under these prefixes stays live
 * for users but is noindex,follow and out of the sitemap.
 */
export const offTopicPrefixes = ['/gyms/', '/influencers/'];
/** Pages under an off-topic prefix that earned impressions at peak (Dec 2026 recovery): kept indexed. */
export const offTopicKeep = new Set(['/gyms/new-york/', '/influencers/fitness/india/']);

/** Hub whose pages were merged into programs, tools and product pages (Dec 2026). */
export const mergedHubPaths = ['/uses/'];

export const prunedPaths = new Set([...mergedHubPaths, ...unshippedProductPaths, ...offCoreToolPaths, ...lowDemandGlossaryPaths]);

/** @param {string} path a pathname or full URL */
export const isPruned = (path) => {
  const p = path.replace(/^https?:\/\/[^/]+/, '');
  const slashed = p.endsWith('/') ? p : `${p}/`;
  return prunedPaths.has(slashed) || (!offTopicKeep.has(slashed) && offTopicPrefixes.some((prefix) => slashed.startsWith(prefix)));
};

/** @param {string} path */
export const isBlockedForGoogleOnly = (path) => {
  const m = path.match(/^\/glossary\/([^/]+)\/?$/);
  return !!m && GLOSSARY_BING_ONLY.has(m[1]) && !GLOSSARY_KEEP.has(m[1]);
};
