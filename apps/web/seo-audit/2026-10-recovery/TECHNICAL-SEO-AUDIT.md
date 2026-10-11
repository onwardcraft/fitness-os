# Technical SEO audit

Sources: Search Console (domain property, read 11 Oct 2026; data up to 8 Oct), live production via curl with a Googlebot UA, a full parse of all 1,228 built pages (`audit_dist.py`), and `wrangler dev` to exercise `_redirects` and slash handling.

## Stack

Astro static site (`fitness-os/apps/web`), served as a static-assets Cloudflare Worker `nishanaweb` (`apps/web/wrangler.jsonc`, `html_handling: force-trailing-slash`). Sitemap from `@astrojs/sitemap` with a filter in `astro.config.mjs`. Redirects in `public/_redirects`. Headers in `public/_headers`. Canonical, robots meta and Organization/WebSite JSON-LD in `src/layouts/Layout.astro`. Content data lives in `src/data/*.json`. The app (app.nishaana.com) is a separate repo.

## Findings

| # | Sev | Finding | Affected | Evidence | Status |
|---|---|---|---|---|---|
| T1 | P1 | CI deploy of the marketing site has failed on every run since 2 Jul: `CLOUDFLARE_API_TOKEN` is not set | all deploys | `gh run list`: 11/11 failures; log: "it's necessary to set a CLOUDFLARE_API_TOKEN" | **Needs owner**: add the repo secrets |
| T2 | P2 | Article `publisher` Organization without `logo` | 923 pages (blog, glossary, tools, exercises) | audit_dist: 923 | **Fixed** → 0 |
| T3 | P2 | Glossary `<title>` duplicates the brand | 47 glossary pages | `"… | Nishaana | Nishaana"` | **Fixed** → 0 |
| T4 | P2 | GSC 404s with an existing equivalent | `/exercises/dip`, `/exercises/muscle-up`, `/exercises/handstand`, `/blog/push-pull-legs-guide`, `/nutrition`, `/import-from-strong` | GSC Not found (404) list; live 404 | **Fixed**: 301s, tested in wrangler dev |
| T5 | P3 | GSC 404s with no equivalent | `/exercises/ring-dip`, `/import-from-{boostcamp,trainheroic,fitbod,jefit,gravl,trainerize,stronglifts}`, `/side` | live 404; nothing links to them | Left as 404 (correct) |
| T6 | P3 | Internal links to `/import#…` without trailing slash (307 hop) | 4 pages | audit_dist links_via_redirect | **Fixed** |
| T7 | P2 | July canonical split: Google attributed 48% of impressions to non-slash URLs | ~335 URLs | GSC pages, 13–30 Jul | Already fixed 22 Sep (commit 3a8042e); monitor |
| T8 | P3 | The slash redirect is a **307** (Cloudflare `force-trailing-slash` behaviour), not a 301 | any `/x` URL | `curl -I /exercises/hammer-curl` | No internal links hit it now. Converting it would need a Worker script; not worth the risk |
| T9 | P3 | `www.nishaana.com` doesn't resolve | www | DNS NXDOMAIN | Acceptable. If added, 301 to apex (see wrangler comment) |
| T10 | P3 | Two wrangler configs for the same worker; the root one lacks `html_handling` | deploys via the root config | root `wrangler.jsonc` | Recommend adding `"html_handling": "force-trailing-slash"` to the root config, or deleting it, so a manual deploy can't drop slash enforcement. Not changed: the root config also holds the custom-domain route |
| T11 | P3 | No `lastmod` in sitemap | 1,039 URLs | sitemap-0.xml | Optional; only add if it reflects real content dates |
| T12 | P3 | Stale `sitemap_index.xml` in GSC from Feb 2025 (a previous site) | GSC | Sitemaps report | Owner: remove in GSC |
| T13 | info | FAQPage schema on 1,218 of 1,228 pages | site-wide | schema count | Valid. FAQ rich results are now limited to authoritative gov/health sites, so it has no SERP benefit. Keep only where the FAQ is visible and useful |

## Checks that passed (post-fix build)

- robots.txt: 200, valid, `Allow: /`, references `sitemap-index.xml`. No important resources blocked.
- Sitemap: valid XML (xmllint), `application/xml`, 1,039 URLs = exactly the indexable set. No noindex, redirected or missing URLs in it.
- Canonicals: exactly one per page, absolute, https, apex, trailing slash, self-referencing on all 1,039 indexable pages.
- Noindex is intentional only: 78 compare (draft), 94 thin exercises, 15 community, 1 other.
- Internal links: 0 broken, 0 through a redirect, 0 orphan indexable pages.
- JSON-LD: 0 parse errors across all pages. Types: Organization, WebSite, Article, BreadcrumbList, DefinedTerm(Set), HowTo, ExercisePlan, VideoObject, SoftwareApplication, ItemList, FAQPage.
- Titles and descriptions: 0 duplicates, 0 missing. H1: exactly one per page. Images: 0 missing `alt`, 0 missing `width`.
- Rendering: content is static HTML (Astro). No client-side-only content for main text.
- http → https: 301. HSTS set.
