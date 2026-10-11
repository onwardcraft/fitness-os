# Nishaana.com SEO recovery: executive summary

Audit date: 11 Oct 2026 · Branch `fix/seo-recovery-2026-10` (fitness-os) · **Not deployed**

## The short version

The 30–31 Jul drop was **not caused by a technical defect or a deploy**. No commits landed between 15 Jul and 21 Aug, and every CI deploy has failed (the deploy token secret is missing), so production did not change on those dates. Search Console shows no manual action and no security issue.

What the data shows instead:

- **The "traffic" that disappeared was impressions, not visits.** From 13 to 30 Jul the site had 7,490 impressions at an **average position of 40** and earned 23 clicks. Over the whole 3 months the site earned 77 clicks, and 42 of them came from the brand query "nishaana".
- **The drop hit every section about equally** (exercises −94%, glossary −95%, blog −95%, tools −99%, compare −92%). A template bug would hit one section. A site-wide drop like this is what Google's reassessment of a new domain looks like.
- **About 900 pages went live in roughly 10 days on a brand-new domain.** Between 9 and 15 Jul about 436k lines of content were committed, including 158 blog articles and around 550 "2,000+ word" glossary records. Google initially tested the pages in deep positions, then on about 31 Jul stopped showing most of them.
- **Google is now declining to index much of the site.** 685 pages are indexed. 389 are "Crawled – currently not indexed" and 100 are "Discovered – not indexed". These include core product pages such as `/workout-tracker/`, which was last crawled on 23 Jul. That is a site-level quality/trust signal, not a robots or canonical problem.

## Root-cause classification

| Suspected cause | Verdict | Evidence |
|---|---|---|
| Scaled content on a new domain (≈900 pages in 10 days), triggering a site-wide quality reassessment | **Strongly supported** | All sections fell together. High crawled-not-indexed count, including product pages. Commit volume 9–15 Jul. |
| Trailing-slash URL split (`/x` vs `/x/`) diluting signals in July | **Strongly supported as a contributor, already fixed** | In July, 3,656 of 7,641 impressions went to non-slash URLs. Fixed 22 Sep (internal links normalised; the Worker forces a trailing slash). |
| Glossary pages duplicating exercise and blog pages (cannibalisation) | **Strongly supported as a contributor** | 31 glossary terms duplicate an exercise page and 23 duplicate a blog article |
| Code deploy / robots / noindex / canonical change on 30–31 Jul | **Ruled out** | No commits 15 Jul – 21 Aug. Live robots.txt allows everything. Canonicals are correct. |
| Manual action / security issue | **Ruled out** (checked in GSC) | "No issues detected" on both |
| Sitemap "1,039 submitted, 0 indexed" | **Ruled out (misread)** | The 0 is the *Discovered videos* column. The sitemap reads successfully (last read 7 Oct). |
| Late-Sep/Oct dip | **Possible**: small numbers | The 25–27 Sep spike (100+ impressions/day) faded. Compare pages, the July non-brand click earners, have been `noindex` since 21 Aug by design. |
| Google algorithm update on those dates | **Unable to verify** | Not checked against an external update log |

## Fixed in this branch (verified on the build and in local Workers runtime)

1. **Publisher `logo` missing from Article schema on 923 pages**: added on all 208 source files (923 → 0).
2. **Double brand in 47 glossary titles** ("… | Nishaana | Nishaana"): template fixed (47 → 0).
3. **6 GSC-reported 404s with a genuine equivalent page** now 301 to it. Those without an equivalent stay 404 on purpose.
4. **4 internal links to `/import`** were going through a 307 hop; they now link directly to `/import/` (via-redirect links: 1 target → 0).

The rest of the site is technically clean: 0 broken internal links, 0 orphans, 0 invalid JSON-LD, sitemap = exactly the 1,039 indexable pages, 1 canonical per page, all self-referencing.

## Needs your decision

1. **Deploy**: also add the `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` GitHub secrets so CI deploys stop failing.
2. **Consolidate the 54 duplicate glossary pages** into their exercise or blog counterparts (301), or cut them to short definitions that link to the main page.
3. **Prune or improve the glossary at scale.** About 550 near-uniform long definitions is the clearest scaled-content signal. Recommendation: keep and improve the terms that got impressions, and noindex or merge the rest (list in `CONTENT-QUALITY-AUDIT.csv`).
4. **Compare pages (78, noindex since 21 Aug)**: these earned most of July's non-brand clicks. Verify the competitor claims, then lift the noindex.
5. **Copy accuracy**: `/import/` claims JEFIT import, but the app supports Strong, Hevy and Nishaana JSON only.
6. **AdSense on a product marketing site**: consider removing it. Ads on fresh, mass-produced informational pages add to the "made for search" impression.
7. Remove the stale `sitemap_index.xml` (submitted Feb 2025, from a previous site on this domain) in Search Console.

No ranking recovery is promised. Google controls indexing; see `GOOGLE-SEARCH-RECOVERY-PLAN.md` for monitoring.
