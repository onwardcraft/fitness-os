// Phase-0 prune list (SEO execution plan, batch FIX, Nov 2026).
// Pages here stay live for users but are `noindex, follow` and left out of the sitemap.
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

export const prunedPaths = new Set([...unshippedProductPaths, ...offCoreToolPaths]);

/** @param {string} path a pathname or full URL */
export const isPruned = (path) => {
  const p = path.replace(/^https?:\/\/[^/]+/, '');
  return prunedPaths.has(p.endsWith('/') ? p : `${p}/`);
};
