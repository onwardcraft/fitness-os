# Fix log

Branch `fix/seo-recovery-2026-10` (repo fitness-os). Not committed and not deployed.

| # | Files | Defect | Root cause | Fix | Tests | Result |
|---|---|---|---|---|---|---|
| 1 | 207 page files under `src/pages/{blog,glossary,exercises,programs,tools,…}` incl. `glossary/[term].astro` | Article `publisher` had no `logo`/`url` (923 pages) | Hand-copied literal `publisher: { '@type': 'Organization', name: 'Nishaana' }` | Same literal plus `url` and `logo: ImageObject(/logos/nishaana-logo.png)` (the logo the site Organization already uses; live 200) | build, audit_dist, JSON-LD parse | 923 → 0 |
| 2 | `src/pages/tools/tdee-calculator.astro` | Same as 1, multi-line variant | — | Added `url` + `logo` | as above | fixed |
| 3 | `src/pages/glossary/[term].astro` | 47 titles end "\| Nishaana \| Nishaana" | Some `titleTag` values in `glossary-content.json` already include the brand, and the template appends it again | Append the brand only if it's not already there and fits in 60 chars | build + grep on dist | 47 → 0 |
| 4 | `public/_redirects` | 6 URLs Google reports as 404 have a real equivalent | Old slugs/links from July | 301s (slash and non-slash): dip→chest-dip, muscle-up/handstand→glossary, blog PPL→programs PPL, /nutrition→/nutrition-tracker/, import-from-strong→/import/#strong | `wrangler dev`: all 301 to the right target; /import-from-jefit stays 404 | fixed |
| 5 | `src/pages/{web-app,workout-tracker,integrations}.astro`, `compare/nishaana-vs-hevy.astro` | `/import#x` links cost a 307 hop | Missing trailing slash | `/import/#x` | audit_dist links_via_redirect 1 → 0 | fixed |
| 6 | `seo-audit/2026-10-recovery/audit_dist.py` (new) | — | — | Reusable dist auditor (canonical, robots, sitemap, links, schema, titles) | — | — |

Outstanding concern: JEFIT import is claimed on `/import/` and elsewhere but isn't supported by the app. I left the copy unchanged; it's flagged for your review. I deliberately did not add a JEFIT redirect.
