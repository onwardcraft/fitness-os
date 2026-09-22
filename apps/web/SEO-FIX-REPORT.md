# Nishaana — Ahrefs Site Audit remediation

Source: Ahrefs crawl of 21 Sep 2026 (+ exported `404 page` CSV, 424 rows).
All numbers below re-verified against a fresh `astro build` of `apps/web`.

## Result

| Ahrefs issue | Before | After |
|---|---:|---:|
| 404 page / 4XX page | 424 | **0** |
| Page has links to broken page (indexable + not) | 302 + 37 | **0** |
| Page has links to redirect (indexable + not) | 1,039 + 188 | **0** |
| 3XX redirect | 1,221 | **0 internal hops** |
| Redirect chain | 1 | **0** |
| Redirected page has no incoming internal links | 985 + 188 | **0** |
| Meta description too long | 160 + 58 | **0** |
| Meta description too short | 23 | **0** |
| H1 / meta description / OG / X-card missing, low word count, no outgoing links, title too short | 1 each | **0** |
| Structured data rich-results error | 53 | **0** |
| Indexable page not in sitemap | 1 | **0** |
| External 4XX / 5XX (genuinely dead) | 22 | **0** |

Indexable pages: **1,039** — all now pass every on-page check.

## What was actually wrong, and what I changed

### 1. 424 internal 404s — links to pages that were never written
Every URL in the Ahrefs CSV was genuinely missing (none were trailing-slash artifacts).
Most came from two fields in `src/data/glossary-content.json` (`blogPillar.url`,
`demonstratedBy.url`) plus `relatedTerms` slugs and hand-written prose links.

- **35 were real pages under a different slug** — matched via the `aliases` in
  `glossary.json` / `exercises.json` or a verified morphological variant
  (e.g. `/exercises/back-squat` → `/exercises/barbell-back-squat`,
  `/glossary/macronutrients` → `/glossary/macros`). Links repointed **and** a 301
  added so any existing inbound link still resolves.
- **389 had no destination.** I did not invent pages or point them at loosely
  related ones. The links were removed: 268 `blogPillar`, 135 `demonstratedBy`,
  74 `relatedTerms` entries and 49 in-prose anchors unwrapped to plain text.
- 2 stragglers fixed by hand (`/exercises/dip` → `/exercises/chest-dip`,
  `overhead-dumbbell-triceps-extension` → `overhead-dumbbell-extension`).

### 2. 1,221 redirects — the big one
`astro.config.mjs` sets `trailingSlash: 'always'` and the Worker sets
`html_handling: force-trailing-slash`, but **73,379 internal links had no trailing
slash**, so nearly every internal click cost a 301 hop. Normalised across
`href="…"`, template literals, nav/footer/layout link arrays, `url`/`href` fields in
the data JSON, JSON-LD `${SITE}/…` URLs and `sameAs`. Now **0**.

### 3. Redirects were being served as HTML stubs, not 301s
Astro's `redirects` config emits a meta-refresh stub page for each rule. On a
static-assets Worker the stub file wins over `_redirects`, so `/waitlist` was
returning **200 + a thin noindex page** instead of a 301 — that is the page behind
every "1 page" flag (no H1, no meta description, no outgoing links, low word count,
title too short). All 46 rules moved into `public/_redirects`; the stubs are gone.

### 4. Meta descriptions
215 over-long descriptions shortened by dropping a trailing sentence at a sentence
boundary (no truncation mid-word); the `/programs/category/` and `/glossary/category/`
templates now compose a description that degrades gracefully instead of slicing the
blurb; the exercise template pads thin data-supplied descriptions.

### 5. Structured data
208 `Article`/`BlogPosting` JSON-LD blocks were missing the `image` property Google
requires. Added, pointing at the same asset as `og:image`. All JSON-LD parses.

### 6. External links
Checked all 3,438 unique outbound URLs. **22 were genuinely dead** and are fixed —
App Store IDs re-resolved through the iTunes Search API, Play Store package names
re-resolved and verified, 5 moved NASM articles repointed, `hevyapp.com/pricing` →
`hevy.com/pricing`, dead `brick.fit/new-york` → `brick.fit`.

The other ~250 non-200 responses are **bot-blocking, not broken links** — exrx.net
(108), nsca.com (62), muscleandstrength.com (33) return 403 to non-browser clients,
and every fda.gov URL returns 404 to any client while loading fine in a browser
(spot-checked). Left alone deliberately.

## Deliberately NOT changed

**189 `noindex` pages** (Ahrefs: "Noindex page 188"). These are intentional and
documented in the code, not defects:

- **78 `/compare/` pages** — `astro.config.mjs` marks these DRAFT "while their
  competitor claims are unverified". Indexing them would publish unverified claims
  about named competitors.
- **94 thin `/exercises/` pages** — not yet enriched; noindexed until written.
- **16 `/community/` pages** and the 404 page.

Removing the `noindex` would clear the Ahrefs warning while making the site worse.
These clear themselves as the content gets written.

**45 titles over 65 characters** — Ahrefs did not flag these, and rewriting them
mechanically would cost more in copy quality than it gains.

## Guardrail

`seo-audit/check-links.py` had a baseline of 424 known-missing targets so builds
wouldn't fail on them. The baseline is now **0** — any newly introduced broken
internal link fails `npm run build:checked`.

## Backup

Pre-change snapshot of `src/`:
`/private/tmp/claude-501/-Users-ritik-Personal-Nishaana-App/cbe8d26a-b18a-4303-b951-1c6de50b5d8a/scratchpad/src-backup-prefix.tgz`
(this project is not a git repo)
