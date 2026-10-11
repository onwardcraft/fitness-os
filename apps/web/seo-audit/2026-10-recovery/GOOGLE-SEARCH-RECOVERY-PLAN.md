# Google Search recovery plan

## Baseline (GSC, Web search, data to 8 Oct 2026)

| Period | Clicks | Impressions | Avg position |
|---|---:|---:|---:|
| 13–30 Jul | 23 | 7,490 | 40.1 |
| 31 Jul – 17 Aug | 11 | 376 | 67.5 |
| Last 3 months total | 77 (42 branded "nishaana") | 10.5k | 38.6 |
| 28 Sep – 8 Oct | ~10 | ~100 | ~6 (almost all branded) |

- Daily: 785 impressions on 14 Jul (peak), 209 on 30 Jul, 19 on 31 Jul. Since then 2–111 per day.
- Indexing: 685 indexed. Not indexed: 546 page-with-redirect (old non-slash URLs, expected), 389 crawled-not-indexed, 100 discovered-not-indexed, 66 noindex, 15 404s, 4 redirect errors (stale, from 2 Jul).
- Manual actions: none. Security issues: none. CWV mobile: all good.

## Affected page groups (impressions 13–30 Jul → 31 Jul – 17 Aug)
exercises 2,744 → 173 · glossary 1,765 → 88 · blog 1,723 → 80 · compare 491 → 39 · tools 445 → 1 · influencers 147 → 1 · programs 131 → 0 · gyms 120 → 25.

## Lost queries (non-brand, July)
Exercise how-to terms (hammer curl(s), decline bench press, step-up, concentration curl, t-bar row), glossary terms (supination), and app comparisons (jefit vs hevy, alpha progression vs hevy/fitbod). The comparison queries produced most non-brand clicks.

## Technical fixes completed
See FIX-LOG.md (publisher logo, glossary titles, 404→301 equivalents, /import links). The trailing-slash consolidation was done earlier, on 22 Sep.

## Search Console actions (owner, after deploy)
1. Remove the stale `sitemap_index.xml` (Feb 2025). Keep `sitemap-index.xml`.
2. Don't resubmit the sitemap just for this deploy; it's read regularly (last read 7 Oct).
3. Request indexing for no more than about 5 pages that you've actually improved (for example `/workout-tracker/`, `/`, and the best exercise pages). Don't bulk-request.
4. After pruning or consolidation: validate fixes in Page indexing → "Not found (404)".

## The content work that actually matters (approval needed)
1. Consolidate the 54 glossary pages that duplicate exercise or blog pages.
2. Shrink the glossary to terms that are distinct and useful. Noindex or merge the long tail of 2,000-word definitions.
3. Add named, real authorship and expert review to health and nutrition articles. The current author is "Nishaana Research Team".
4. Verify the compare pages and re-enable indexing for them.
5. Strengthen product pages with real screenshots and proof of usage, and make claims match the app.

## Monitoring schedule
- Weekly for 8 weeks: indexed count, crawled-not-indexed count, non-brand impressions, and whether `/workout-tracker/` has been recrawled since 23 Jul.
- Record the deploy date here: `____`.
- Recovery criteria: a rising indexed count, crawled-not-indexed falling below 200, and non-brand impressions holding steady week on week. Expect months, not days. Nothing here guarantees Google will re-rank the site.
