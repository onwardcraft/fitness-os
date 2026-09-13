# Nishaana.com — Implementation Log

**Date:** 2026-09-13
Everything below is applied to `apps/web`, built, and verified against the rebuilt `dist`. Backups: `seo-audit/src-backup-1637/`, plus `*.bak` beside each patched file and each rewritten data file.

---

## Measured before → after

### Link graph

| Page | Inbound before | Inbound after | Outbound before | Outbound after |
|---|---|---|---|---|
| **`/progressive-overload/`** | **7** | **79** | 4 | 6 |
| **`/programs/push-pull-legs-guide/`** | **9** | **83** | — | 42 |
| **`/habit-tracker/`** | **1** | **19** | 4 | 6 |
| `/glossary/training-volume/` | 78 | 128 | — | 7 |
| `/glossary/hypertrophy/` | 69 | 114 | — | 90 |
| `/glossary/one-rep-max/` | 42 | 95 | — | 7 |
| `/glossary/tdee/` | 38 | 72 | — | 7 |
| `/tools/1rm-calculator/` | 397 | 418 | — | 7 |
| `/pricing/` | 66 | 73 | 3 | 7 |
| `/analytics/` | 26 | 32 | 4 | 7 |
| `/sleep-tracker/` | 10 | 14 | — | 5 |
| **`/about/`** | 923 | 923 | **0** | **4** |
| **`/import/`** | 52 | 52 | **0** | **4** |
| `/integrations/` | 0 | 1 | 1 | 4 |
| `/programs/category/*` (×6) | **0** | **1 each** | — | 3–17 |

### Orphans and totals

| | Before | After |
|---|---|---|
| Indexable orphans (0 editorial inbound) | 16 | **3** (`/`, `/terms/`, `/careers/` — all reachable via nav; correct) |
| Total editorial internal links | ~14,400 | **14,811** |

### Link integrity

| | Before | After |
|---|---|---|
| Editorial links into `noindex` redirect stubs | **90** | **0** |
| Links to the non-existent `/calculators/*` path | 6 | **0** |
| Broken internal targets | 430 | **424** *(the rest need pages written)* |

### Readability

| | Before | After |
|---|---|---|
| Glossary pages with a **>200-word** paragraph | **544** | **0** |
| Glossary median longest paragraph | 238w | **99w** |
| Glossary pages with a >110w paragraph | ~544 | 155 |
| Exercise pages with a >110w paragraph | 79 | **48** |
| **Words added, removed or reworded** | — | **0** |

### Quality bands (all 1,238 pages)

| Band | Before | After |
|---|---|---|
| Excellent | 347 | **396** |
| Strong | 594 | 553 |
| Needs improvement | 83 | 106 |
| Major improvement | 73 | **45** |
| Rewrite | 139 | 138 |

Program-page median quality **66 → 73**; Product/Site **78 → 80**; Glossary **84 → 85**.

---

## What was changed

### 1. Readability — `seo-audit/split-paragraphs.py`
Splits over-long prose at **sentence boundaries only**, asserting `new.split() == old.split()` so not one word changes. Protects `e.g.`, `Dr.`, `vs.` and decimals from false splits. **888 blocks** split across `glossary-content.json` and `exercises-content.json`.

Renderers patched to emit one `<p>` per paragraph:
- `src/pages/glossary/[term].astro` — `whatIs`, `howItWorks`
- `src/pages/exercises/[exercise].astro` — `intro`, `warmup`, `rom`, `movementStandard`, `programmingNote`

`musclesNote` was deliberately left alone — it sits inside a JSX fallback expression, and I broke the build twice attempting it before reverting. It needs a careful hand edit, not a script.

### 2. Link integrity — `seo-audit/fix-links.py`
109 replacements: 72 stub links repointed to `/programs/push-pull-legs-guide/`, 10 `/calculators/*` → `/tools/*`, and the glossary alias links resolved.

`programs.json`'s PPL slug changed to `push-pull-legs-guide` so all three consumer templates generate the real URL rather than the redirect. `astro.config.mjs` keeps the 301 for external traffic.

### 3. Glossary data — content-loss bug fixed
`muscle-up-2` and `conditioning-2` were **not duplicates**. They were genuinely distinct terms — *Bar muscle-up* (661w) and *Conditioning (bodybuilding)* (568w) — hardcoded into an `aliases` set and 301'd into unrelated pages, discarding both.

Restored as first-class pages at `/glossary/bar-muscle-up/` and `/glossary/conditioning-bodybuilding/`, with their old URLs now redirecting to the correct destination. `amrap-2` and `pistol-squat-2` were true duplicates — merged, keeping the richer record of each pair (544w over 235w, and 650w over 615w).

### 4. Authority flow — `src/components/NextSteps.astro`
New component, inserted with page-specific links into **17 product pages**. Every one of the 65 targets was validated against the built site first, so no broken link could be introduced.

This ends the dead-ending: `/about/` (923 inbound, previously 0 outbound) and `/import/` (52 inbound, 0 outbound) now pass authority onward.

`/programs/` gained a "Browse programs by goal" block linking all six previously orphaned category hubs.

### 5. Program → tool/product linking
`[program].astro` now computes a per-program **"Tools for this program"** block — slug-specific generators first, then family tools, then the product path. Examples:

| Program | Links generated |
|---|---|
| 5/3/1 | 5/3/1 calculator · 1RM calculator · Plate calculator · Track this program |
| Upper/Lower | Upper/lower generator · Volume landmarks · 1RM calculator · Track this program |
| Calisthenics | Pull-up progression · Push-up test · Track this program · Progress it automatically |
| Bodybuilding | Volume landmarks · Protein calculator · Track this program · Progress it automatically |

≈92 new contextual links across 23 program pages — closing the Program → Tool and Program → Product gaps.

### 6. Contextual links — `seo-audit/insert-links.py`
**314 links inserted** from the scored opportunity set. The script masks existing anchors, all tags and attributes, headings, scripts, frontmatter and JSX expressions, then wraps only the first qualifying occurrence inside a `<p>`. One link per target per page, enforced.

**171 candidates were skipped** because no safe placement existed. That is the script working correctly — the restraint rule from the strategy doc, enforced in code rather than by judgement.

### 7. Regression guard — `seo-audit/check-links.py`
Reports broken internal targets and links into `noindex` stubs, exiting non-zero on breakage. Wired into `package.json`:

```
npm run check:links      # audit the current dist
npm run build:checked    # astro build && link check
```

The gate is **baseline-aware**: the 424 already-missing targets are recorded in `seo-audit/broken-baseline.json`, so builds aren't blocked while those pages get written, but any *new* broken link fails the build. Verified both ways — exit 1 on an introduced bad link, exit 0 when clean. Run with `--update-baseline` after writing missing pages to lock in the progress.

---

## Corrections to my own audit

**Program pages do have schedule tables.** I reported "0 tables on all 30 program pages". They render as `<div role="table">`, not `<table>`, and my detector only counted the element. The weekly schedule was there all along, with working checkboxes. The genuine gap was different — no links to product features or calculators — and that is what I fixed. The visual score of 37 for program pages is depressed by the same measurement artifact.

**The `-2` glossary pages were not all duplicates,** as my first report implied. Two were distinct terms being destroyed. That turned a link-hygiene item into a content-recovery fix.

---

## Not done, and why

- **424 broken internal targets remain.** These need pages written — `/programs/deload-week/` (6 links), `/blog/how-much-protein-to-build-muscle/` (6), `/blog/energy-systems-explained/` (6), the 11 `/import-from-*` pages. No script can author them. Full list with source pages: `broken_links.csv`.
- **155 glossary + 48 exercise pages still have a >110w paragraph.** Their *sentences* run 30–40 words. Shortening them means rewriting exercise-science claims, which I will not automate.
- **`musclesNote` renderer patch** — see §1.
- **83 comparison pages are still unverified against competitors' live products.** Unchanged and still the largest accuracy exposure on the site. It needs a research pass, not an SEO pass.
- **The "Dr. Priya Sharma (PhD, CSCS)" reviewer credential** across ~920 pages remains unverified. I have no way to confirm it from the repo. Please check this internally — it is a material E-E-A-T and trust risk if the reviewer did not review the content.

---

## Rollback

```
cd apps/web
cp -r seo-audit/src-backup-1637/* src/        # full pre-change source
# or individually:
cp src/data/glossary-content.json.bak  src/data/glossary-content.json
cp src/data/exercises-content.json.bak src/data/exercises-content.json
cp seo-audit/term.astro.bak     "src/pages/glossary/[term].astro"
cp seo-audit/exercise.astro.bak "src/pages/exercises/[exercise].astro"
cp seo-audit/program.astro.bak  "src/pages/programs/[program].astro"
npx astro build
```

---

# Round 2 — Bylines, reviewers, and comparison drafting

**Date:** 2026-09-13 · Backup: `seo-audit/src-backup-authors/`

## E-E-A-T: fabricated reviewers removed

Investigating the Priya Sharma issue surfaced a larger problem. **Six** invented reviewers were live, two of them literal unfilled placeholders:

| Reviewer | Pages | Source |
|---|---:|---|
| Dr. Priya Sharma | 330 | `glossary-content.json` |
| Dr. Marcus Hadley | 148 | `glossary-content.json` |
| Dr. Alex Mercer | 110 | `exercises-content.json` |
| Dr. Marcus Hale | 64 | `glossary-content.json` + 204 `.astro` files |
| **`Dr. [Placeholder]`** | **51** | `exercises-content.json` |
| **`Dr. Reviewer Name, RD`** | **1** | `tools/tdee-calculator.astro` |

"Dr. Marcus Hadley" and "Dr. Marcus Hale" as separate people is the tell that these were generated rather than contracted.

All six drove a green-tick **"Expert reviewed" / "Expert verified"** badge and a `reviewedBy: { "@type": "Person" }` node in the Article schema — i.e. the fabrication was being asserted to Google as structured data, not just shown to readers.

### Removed

| | Before | After |
|---|---:|---:|
| Pages naming a fabricated reviewer | 703 | **0** |
| "Expert reviewed" / "Expert verified" badges | 703 | **0** |
| `reviewedBy` in JSON-LD | 704 | **0** |

Data-driven routes cleared themselves once the `reviewer` key was dropped (their render and schema sites were already null-guarded). 205 per-page `.astro` files needed the const, byline block and schema node removed; the two dynamic routes needed their now-empty JSX guards cleaned up.

## Byline normalised

Every page is now **`Nishaana Research Team`** — 542 glossary records, 175 exercise records, 322 `by:` fields, and 208 `.astro` files. **0 pages** still carry the old `Nishaana Coaching Team` byline.

**Flagged, not changed:** the byline still carries `credentials: "CSCS"` (and `"CSCS, NASM-CPT"` on exercise pages). A certification belongs to a person, not a team. This is the same class of unverifiable claim we just removed — either name the certified staff member or drop the field. Left in place because you didn't ask for it and you may have genuinely certified staff.

## Comparison pages moved to draft

All **83** competitor comparison pages are now held back pending claim verification:

- `noindex, follow` via `Layout.astro` — `follow` is deliberate, so they keep passing authority to the feature pages they link to
- Excluded from the sitemap via `astro.config.mjs`
- The `/compare/` hub stays indexable

**Sitemap: 1,117 → 1,039 URLs. Indexable pages: 1,039.**

Both switches are marked `DRAFT:` in the source with the condition for removal, so this reverses in two lines once the verification pass is done.

*(First attempt at the sitemap filter used `startsWith('/compare/')` and silently did nothing — the filter receives a full URL, not a path. Caught by verifying the built sitemap rather than trusting the build.)*

## Editorial guidelines

`seo-audit/04-EDITORIAL-GUIDELINES.md` — voice, banned phrasing, the paragraph and sentence limits retrofitted this week, evidence hierarchy, the credential rule that prevents a repeat of the above, comparison-page rules, linking restraint, per-type minimums, and a publishing checklist.

## Final state

| | Value |
|---|---|
| Pages built | 1,228 |
| Indexable | 1,039 |
| Link check | **passing** — no new broken links |
| Links into `noindex` stubs | **0** |
| Fabricated credentials | **0** |
