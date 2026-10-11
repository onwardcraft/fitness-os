# Post-fix validation (11 Oct 2026, local; production not yet deployed)

| Check | Baseline | After |
|---|---|---|
| `astro build` | pass, 1,228 pages | pass, 1,228 pages |
| `seo-audit/check-links.py` (project link checker) | — | 0 broken targets |
| Broken internal links | 0 | 0 |
| Internal links through a redirect | 1 target (4 pages) | 0 |
| Invalid JSON-LD blocks | 0 | 0 |
| Pages with publisher missing logo | 923 | 0 |
| Double-brand titles | 47 | 0 |
| Sitemap XML (xmllint) | valid | valid |
| Sitemap URLs / indexable pages | 1,039 / 1,039 | 1,039 / 1,039 |
| Noindex pages in sitemap | 0 | 0 |
| Canonical issues | 0 | 0 |
| Orphan indexable pages | 0 | 0 |

**Redirect tests** (`wrangler dev -c apps/web/wrangler.jsonc`, the same runtime as production): `/exercises/dip` and `/exercises/dip/` → 301 `/exercises/chest-dip/`; `/nutrition` → 301 `/nutrition-tracker/`; `/import-from-strong` → 301 `/import/#strong`; `/blog/push-pull-legs-guide/` → 301 `/programs/push-pull-legs-guide/`; `/exercises/muscle-up` → 301 `/glossary/muscle-up/`; `/import-from-jefit/` → 404 (intended); `/glossary/handstand` → 307 `/glossary/handstand/`; `/waitlist/` → 301 app; `/robots.txt` and `/sitemap-index.xml` → 200; unknown URL → 404.

**Live production (unchanged code)**: robots 200, sitemap index 200 with 1,039 URLs, http→https 301, representative pages 200 with a self-canonical, compare pages `noindex, follow`.

**Not run**: browser-based mobile layout regression. Only markup and metadata changed, with no CSS or layout edits. App authentication flows are out of scope because the app is a separate repo and wasn't changed.

**Awaiting approval:** deploy; CI secrets; glossary consolidation and pruning; compare-page noindex removal; JEFIT copy; AdSense removal; GSC stale sitemap removal.
