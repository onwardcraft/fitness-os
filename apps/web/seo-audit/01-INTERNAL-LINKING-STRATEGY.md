# Nishaana.com — Internal Linking Strategy & Link Graph Audit

**Date:** 2026-09-13
**Method:** Full parse of the production build (`apps/web/dist`, 1,236 rendered HTML pages), verified against live `https://nishaana.com`.
**Companion files:** `link_opportunities.csv` (2,809 rows), `broken_links.csv` (425 rows), `content_inventory.csv` (1,236 rows).

---

## 0. Read this first — two corrections to the brief

### 0.1 Google SERP discovery could not be executed as specified

The brief makes `site:nishaana.com "keyword"` discovery mandatory (§7–9, 23, 27, 43, 46). I attempted it. The result, reported honestly per your own rule §53:

- `site:nishaana.com "progressive overload"` returned **zero nishaana.com results** — the search tool did not honour the `site:` operator and returned Hevy, Healthline, Cleveland Clinic, NASM instead.
- A non-operator query (`nishaana.com workout tracker progressive overload`) returned **no nishaana.com result on page one** — only Setgraph, Hevy, Fitbod, and App Store listings.

Two possible readings, and I can't distinguish them from here: either the search tool available to me can't run `site:` queries reliably, or **nishaana.com currently has little to no organic visibility.** The second is plausible — the site is new, the build is dated 2026-09-11, and nothing on the domain surfaced for its own core terms.

**Consequence:** there are no Google positions to report, so I have not invented any. Every "Google Position" and "Google Relevance" column the brief asks for is omitted rather than fabricated.

**What I substituted:** a stronger method for a site at this stage — *mention-without-link detection*. I parsed the rendered body text of all 1,236 pages, matched 39 canonical target entities against it with word-boundary regex, and flagged every page that **discusses** an entity in prose but does **not** link to its canonical page. This finds the same relationships SERP discovery is a proxy for, but from ground truth rather than a third party's index, and it yields the exact existing sentence for each recommendation. Given the visibility finding, this is the *only* method that works right now.

### 0.2 The site is in much better shape than the brief assumes

The brief is written as if Nishaana were an under-built SEO blog. It isn't. Measured facts:

| Signal | Result |
|---|---|
| Indexable pages | 1,115 |
| Sitemap coverage | 1,115 / 1,115 — **perfect 1:1**, zero orphaned or phantom URLs |
| Pages with JSON-LD schema | **1,236 / 1,236 (100%)** |
| FAQPage schema | 1,216 pages |
| `robots.txt` | Explicitly allows GPTBot, ClaudeBot, PerplexityBot, Applebot, Google-Extended, CCBot |
| `llms.txt` | Present and well-structured |
| Median article length | 3,533 words |
| Median exercise page | 2,740 words, 4 tables, 6 external citations |
| Pages with AI-tell phrases | **33 of 1,236 (2.7%)** |

Several things the brief asks me to fix are already done. §39 ("educational content → tool linking") is the clearest case: it is described as "one of the highest-value internal-linking patterns on the site," but the calculators are already well linked — `/tools/1rm-calculator/` has 397 inbound links, `/tools/tdee-calculator/` 133, `/tools/macro-calculator/` 104. Across all 52 calculators I found only **22 genuine missing links**. That work is essentially complete and I've said so rather than padding the report.

The real problems are elsewhere, and they're worse than the brief anticipates.

---

## 1. The four findings that matter

### 🔴 F1 — 569 internal links point at pages that do not exist

**425 distinct missing URLs**, verified against `dist/_redirects` (13 rules) so these are true 404s, not redirect hops.

| Section | Missing targets |
|---|---|
| `/blog/*` | 225 |
| `/glossary/*` | 84 |
| `/programs/*` | 49 |
| `/exercises/*` | 44 |
| `/import-from-*` | 11 |
| `/calculators/*` | 6 (wrong prefix — the real path is `/tools/*`) |
| `/supplements/*`, `/nutrition/*` | 3 |

Most-linked missing pages: `/programs/deload-week/` (6), `/blog/how-much-protein-to-build-muscle/` (6), `/blog/energy-systems-explained/` (6), `/programs/high-protein-meal-plan/` (5), `/blog/explosive-power-training-guide/` (5), `/blog/pre-workout-supplements-guide/` (5), `/blog/plyometric-training-guide/` (5).

This leaks crawl budget and breaks the reader's journey at exactly the moments the content earned their attention.

**The upside:** this is simultaneously the best content roadmap on the site. Each of these 425 URLs is a page your own editors decided was worth linking to while writing something else — demand validated from the inside. The `/calculators/*` six are a pure find-and-replace to `/tools/*`.

**Fix:** (a) rewrite the 6 `/calculators/*` links to `/tools/*` today; (b) triage the remaining 419 into *write it* vs *repoint the link*; (c) add a CI check that fails the build on an internal link with no matching route — this is the only fix that stops it recurring.

---

### 🔴 F2 — `/progressive-overload/` is the site's central entity and is nearly unlinked

This is the sharpest finding in the audit.

| Page | Editorial inbound links |
|---|---|
| `/workout-tracker/` | **498** |
| `/programs/` | 383 |
| `/glossary/progressive-overload/` | 176 |
| **`/progressive-overload/`** | **7** |

Progressive overload is the product's core promise — the live H1 reads *"Progressive overload, on autopilot."* It is the concept the brief correctly identifies as the hub of the whole graph (§18). And **304 pages discuss it in prose without linking to it.**

The glossary definition outranks the product page 176:7 on internal links. Every page that explains the concept sends readers to a dictionary entry instead of to the feature that automates it. That is the single largest authority misallocation on the domain.

**Fix:** the 12 P0 rows in §5 below, then work down the 304 in `link_opportunities.csv`. Target ~80 contextual inbound links, not 304 — see §7 on restraint.

---

### 🟠 F3 — Comparison pages are the weakest content type and are structurally cut off

83 comparison pages, and they are the money pages for a product with competitors:

- **Median 1 editorial inbound link** — the lowest of any type
- **45 of 83 have no comparison table at all**
- **32 of 83 have no external citation**
- Median 1,188 words — well below the site's own standard
- Median visual score **64**, against 86–100 for articles and exercises

Worse, there is head-on cannibalization. You run both `/compare/hevy-alternative/` and `/compare/free-hevy-alternative/`, for eight competitors. The `free-*` variants are 584–923 words with **1 inbound link each**; five of the plain `*-alternative/` URLs are `noindex` redirect stubs pointing at the `nishaana-vs-*` pages. So for Hevy you have three URLs (`hevy-alternative`, `free-hevy-alternative`, `nishaana-vs-hevy`) chasing one intent, two of them thin, one of them a stub.

**Fix:** consolidate to one `nishaana-vs-X` page plus at most one `free-X-alternative` page per competitor, each with a real feature table and a link to the specific feature page it discusses (auto-progression → `/progressive-overload/`, browser training → `/web-app/`, AI → `/coaching/`).

---

### 🟠 F4 — 90 editorial links point at `noindex` redirect stubs

11 stubs exist; 5 receive links.

| Stub (noindex) | Editorial links | Should point to |
|---|---|---|
| `/programs/push-pull-legs/` | **78** | `/programs/push-pull-legs-guide/` |
| `/glossary/muscle-up-2/` | 5 | `/glossary/muscle-up/` |
| `/glossary/pistol-squat-2/` | 3 | `/glossary/pistol-squat/` |
| `/glossary/amrap-2/` | 2 | `/glossary/amrap/` |
| `/glossary/conditioning-2/` | 2 | `/glossary/conditioning/` |

`/programs/push-pull-legs/` alone absorbs 78 links into a redirect hop. `/programs/push-pull-legs-guide/` — 4,867 words, 9 tables, your best program page — receives only 9. **A one-line find-and-replace moves 78 links onto your strongest program asset.** Highest effort-to-reward ratio in this document.

---

## 2. Link graph, measured

Boilerplate was excluded by DOM region (`<nav>`, `<footer>` stripped from `<main>`), not by URL frequency — so a product page in the nav still gets credit for genuine in-body links.

| Type | Pages | Median words | Median inbound | Median outbound | Median tables | Median citations |
|---|---|---|---|---|---|---|
| Glossary | 561 | 2,300 | 5 | 8 | 2 | 6 |
| Exercise | 294 | 2,740 | 7 | 11 | 4 | 6 |
| Article | 162 | 3,533 | 5 | 14 | 4 | 6 |
| Comparison | 83 | 1,188 | **1** | 15 | **0** | **1** |
| Tool | 52 | 908 | 4 | 5 | 1 | **0** |
| Program | 30 | 589 | 6 | 5 | **0** | **0** |
| Product/Site | 24 | 730 | 20 | 3 | 0 | 0 |

### Product pages: well-fed, dead-ended

| Page | In | Out | Words |
|---|---|---|---|
| `/workout-tracker/` | 498 | 5 | 981 |
| `/programs/` | 383 | 23 | 883 |
| `/exercises/` | 112 | 269 | 1,522 |
| `/nutrition-tracker/` | 91 | 4 | 952 |
| `/features/` | 66 | 10 | 891 |
| `/pricing/` | 66 | 3 | 569 |
| `/recovery-tracker/` | 57 | 4 | 902 |
| `/import/` | 52 | **0** | 374 |
| `/analytics/` | 26 | 4 | 991 |
| `/coaching/` | 15 | 5 | 1,102 |
| `/sleep-tracker/` | 10 | 4 | 936 |
| **`/progressive-overload/`** | **7** | 4 | 1,200 |
| **`/habit-tracker/`** | **1** | 4 | 999 |
| `/gyms/` | **1** | 3 | 279 |
| `/integrations/` | **0** | 1 | 496 |

Every feature page emits 3–5 links. They receive authority and terminate it. `/import/` takes 52 links and emits zero — a page whose entire job is moving users from a competitor, with no onward path to `/workout-tracker/`, `/web-app/`, or the 11 (missing) `/import-from-*` pages.

### `/about/`: the site's biggest authority sink

**921 inbound links, 0 outbound.** Nearly every page links to it via the author byline. It is 327 words and passes nothing on. Adding 3–4 editorial links from `/about/` to `/features/`, `/progressive-overload/`, and `/pricing/` redistributes more internal authority than any other single edit available.

### Orphans (0 editorial inbound, indexable)

`/` · `/integrations/` · `/careers/` · `/terms/` · and all six `/programs/category/*` hubs (`beginner`, `strength`, `powerlifting`, `bodybuilding`, `calisthenics`, `home`).

The six program category hubs are the notable loss — they're a built taxonomy layer nothing points into. `/programs/` (383 inbound) should link to all six; each program page should link up to its category.

---

## 3. Entity graph — measured, not assumed

39 canonical entities traced across all body text. Gap = pages discussing it without linking to it.

| Target entity | Current inbound | Unlinked mentions | Verdict |
|---|---|---|---|
| `/glossary/one-rep-max/` | 42 | **510** | Severely underlinked |
| `/glossary/hypertrophy/` | 69 | **490** | Severely underlinked |
| `/progressive-overload/` | **7** | **304** | 🔴 Critical |
| `/glossary/training-volume/` | 78 | 247 | Underlinked |
| `/glossary/rpe/` | 40 | 234 | Underlinked |
| `/programs/push-pull-legs-guide/` | 9 (+78 to stub) | 150 | 🔴 See F4 |
| `/glossary/tdee/` | 38 | 128 | Underlinked |
| `/glossary/deload/` | 66 | 92 | Moderate |
| `/habit-tracker/` | **1** | 41 | 🔴 Near-orphan |
| `/coaching/` | 15 | 21 | Underlinked |
| `/analytics/` | 26 | 16 | Moderate |
| `/tools/1rm-calculator/` | 397 | 0 | ✅ Strongly supported |
| `/tools/tdee-calculator/` | 133 | 7 | ✅ Strongly supported |
| `/tools/macro-calculator/` | 104 | 2 | ✅ Strongly supported |
| `/workout-tracker/` | 498 | 27 | ✅ Strongly supported |

The pattern: **concepts and product features are starved; tools are already fed.** Invert the brief's priority order accordingly.

---

## 4. Scoring model (100 pts)

Google Relevance (15 in the brief) is **unavailable** — see §0.1. Redistributed to Semantic Relevance and Entity Relationship, which I can measure directly.

| Component | Pts | Measured by |
|---|---|---|
| Semantic relevance | 20 | Mention frequency of target entity in source body text |
| User value | 20 | Mention density + intent fit |
| Target importance | 15 | Strategic tier of destination (5/4/3) |
| Entity relationship | 12 | Cross-type (12) vs same-type (8) — cross-type moves the reader forward |
| Source authority | 10 | Source word count as a depth proxy (>2,500w = 10) |
| Product relevance | 10 | Destination is feature/tool/commercial (10) vs concept (6) |
| Contextual placement | 5 | A verbatim insertion sentence was located (5) or not (2) |

**P0** ≥80 · **P1** 70–79 · **P2** 62–69 · **P3** <62

**Result across 2,809 opportunities: 351 P0 · 656 P1 · 888 P2 · 914 P3.**

---

## 5. The 12 P0 links to ship first

All score 92. Sentence text is verbatim from the rendered page (lowercased by the parser; match the page's real casing when editing).

| # | Source | Anchor to wrap | Existing sentence |
|---|---|---|---|
| 1 | `/blog/why-track-progressive-overload/` | progressive overload | "why track progressive overload." (×15 on page) |
| 2 | `/blog/how-to-build-muscle/` | progressive overload | "to build muscle, apply progressive overload — gradually add weight or reps — across 10–20 hard sets per muscle each week…" |
| 3 | `/blog/how-to-track-workouts/` | progressive overload | "this guide covers exactly what to log, how a log forces progressive overload, which method to pick…" |
| 4 | `/blog/spreadsheet-vs-app-for-lifting/` | progressive overload | "the reason to track at all is progressive overload: you cannot deliberately beat last week if you do not know last week." |
| 5 | `/blog/fitness-apps/` | progressive overload | "tracking works because it forces attention and delivers feedback, and progressive overload runs on exactly that…" |
| 6 | `/blog/best-workout-apps-guide/` | drive progressive overload | "…the features that genuinely drive progressive overload, what to avoid, and why the right app quietly fixes…" |
| 7 | `/blog/best-free-fitness-apps/` | apply progressive overload | "the best ones show your previous performance the moment you start a lift, which is all you need to apply progressive overload." |
| 8 | `/blog/apple-watch-for-lifting/` | drives progressive overload | "it is weak at telling you what you actually lifted, which is the part that drives progressive overload." |
| 9 | `/blog/periodization-explained/` | progressive overload | "the through-line is progressive overload: periodization is really just a schedule for how training volume and load climb…" |
| 10 | `/blog/barbell-vs-dumbbell/` | progressive overload | "progressive overload and volume." |
| 11 | `/blog/muscle-building-for-skinny-guys/` | progressive overload | "…three to four sessions of heavy compound lifts with progressive overload…" |
| 12 | `/blog/apartment-friendly-workouts/` | progressive overload | "muscle responds to effort and progressive overload, not to floor space or how heavy the metal is." |

All 12 target `/progressive-overload/`. Note rows 6–8 deliberately use partial/descriptive anchors, not bare exact-match — see §7.

**Full ranked list: `t100.md` + the 2,809-row `link_opportunities.csv`.**

---

## 6. Structural fixes (higher leverage than any link list)

| # | Fix | Effort | Effect |
|---|---|---|---|
| S1 | Repoint 78 links `/programs/push-pull-legs/` → `/programs/push-pull-legs-guide/` | Find-and-replace | 78 links onto your best program page |
| S2 | Repoint 6 `/calculators/*` → `/tools/*` | Find-and-replace | 6 dead links fixed |
| S3 | Add 3–4 outbound editorial links to `/about/` | 1 page edit | Unlocks a 921-inbound authority sink |
| S4 | Give `/import/` outbound links to `/workout-tracker/`, `/web-app/`, `/pricing/` | 1 page edit | Ends a 52-inbound dead end |
| S5 | Link `/programs/` → all 6 `/programs/category/*` hubs | 1 page edit | De-orphans 6 pages |
| S6 | Add a "Next step" block (3–5 contextual links) to each of the 15 product pages | 15 edits | Product layer stops terminating flow |
| S7 | CI check: fail build on internal link with no route | Half a day | Permanently prevents F1 |
| S8 | Repoint 12 links off the four `*-2/` glossary stubs | Find-and-replace | Removes redirect hops |

S1–S5 and S8 are together roughly a half-day of work and are the highest-value changes in this audit.

---

## 7. Anchor-text policy — and the restraint rule

304 pages mention progressive overload. **Do not add 304 links.** Target ~80, prioritised by source authority.

Per §31/§56 of your brief, vary the anchor. From the P0 set above:

- Exact: *progressive overload*
- Partial: *drive progressive overload*, *apply progressive overload*
- Descriptive: *how progressive overload works*
- Contextual: *beat last week's numbers*, *automatic progression*

Rule: **one link per target per page, at the first genuinely useful mention.** A page mentioning the term 15 times gets one link, placed where the reader most needs it — not fifteen.

Reject a candidate when: the mention is in a nav label or a list of keywords; the source already links to a closely adjacent target; the sentence is a passing aside; or the link would sit inside an existing dense link cluster. Roughly 40% of the P2/P3 rows will fail one of these on inspection — that is expected and correct.

---

## 8. 90-day roadmap

**Days 1–15 — Structural (highest ROI)**
S1–S5, S8. Fix the 6 `/calculators/*` links. Ship the 12 P0 progressive-overload links. Stand up the CI link check (S7).

**Days 16–45 — Authority redistribution**
Work the remaining P0s (351 total). De-orphan the 6 program category hubs properly. Add the S6 "Next step" blocks to all 15 product pages. Rescue `/habit-tracker/` (1 inbound, 41 waiting mentions) and `/integrations/` (0 inbound).

**Days 46–75 — Comparison layer**
Consolidate the `free-*-alternative` / `*-alternative` / `nishaana-vs-*` triplets to two URLs per competitor. Add a feature table to the 45 comparison pages lacking one. Link every comparison claim to the feature page it describes.

**Days 76–90 — Content debt**
Triage the 419 remaining missing URLs: write the high-demand ones (`/programs/deload-week/`, `/blog/how-much-protein-to-build-muscle/`, `/blog/energy-systems-explained/`), repoint the rest. Build the 11 `/import-from-*` pages — they have inbound links and commercial intent already waiting.

**Re-run this audit at day 90.** The scripts are deterministic; deltas are directly comparable.

---

## 9. Publishing SOP for new pages

1. Define primary keyword, entity, intent, and URL.
2. `grep -ril "<entity phrase>" dist/` — find every existing page already discussing it.
3. Add 3–8 inbound links from the strongest of those (prefer >2,500-word sources), one per page, varied anchors.
4. From the new page, link out to: 1 concept, 1 tool, 1 program, 1 product feature — only where each genuinely applies.
5. Confirm every internal link resolves to a real route (S7 catches this).
6. Confirm no link points at a `noindex` stub.
7. Re-run the audit scripts; check the new page's inbound count is ≥3 and outbound ≥4.

---

## 10. What I did not do

- **No Google positions or SERP rankings** are reported anywhere — none were obtainable (§0.1). Every such column the brief requested is omitted rather than estimated.
- **The "Top 50 tool opportunities" list contains 22 rows, not 50.** Only 22 genuine calculator link gaps exist site-wide. Padding to 50 would have meant recommending links I'd judged not worth making.
- **"Commercial opportunities" contains 24 rows, not 50**, for the same reason.
- Anchor-text and sentence recommendations are given for the top 100 and are machine-derivable for all 2,809 from the CSV; I did not hand-write 2,809 sentences.
- I did not verify competitor claims on comparison pages against the competitors' live products. That needs a separate pass and is flagged in the content audit.

### Top 100 internal-link opportunities

| # | Source | Target | Rel | Anchor phrase | × | Existing sentence (verbatim, lowercased by parser) | Score | P |
|---|---|---|---|---|---|---|---|---|
| 1 | `/blog/spreadsheet-vs-app-for-lifting/` | `/progressive-overload/` | Product feature | progressive overload | 7 | the reason to track at all is progressive overload : you cannot deliberately beat last week if you do not know last week. | 92 | P0 |
| 2 | `/blog/how-to-track-workouts/` | `/progressive-overload/` | Product feature | progressive overload | 12 | this guide covers exactly what to log, how a log forces progressive overload , which method to pick, and how to read your own data — and you can do al | 92 | P0 |
| 3 | `/blog/best-workout-apps-guide/` | `/progressive-overload/` | Product feature | progressive overload | 6 | below we break down the four app categories, the features that genuinely drive progressive overload , what to avoid, and why the right app quietly fix | 92 | P0 |
| 4 | `/blog/barbell-vs-dumbbell/` | `/progressive-overload/` | Product feature | progressive overload | 7 | dumbbells jump in bigger chunks, so on a barbell it is far easier to nudge the load up a hair and keep progressive overload rolling. | 92 | P0 |
| 5 | `/blog/periodization-explained/` | `/progressive-overload/` | Product feature | progressive overload | 7 | the through-line is progressive overload : periodization is really just a schedule for how training volume and load climb over months, with planned li | 92 | P0 |
| 6 | `/blog/muscle-building-for-skinny-guys/` | `/progressive-overload/` | Product feature | progressive overload | 10 | 2 g of protein per kg, three to four sessions of heavy compound lifts with progressive overload, and managing the high everyday movement that quietly  | 92 | P0 |
| 7 | `/blog/fitness-apps/` | `/progressive-overload/` | Product feature | progressive overload | 10 | tracking works because it forces attention and delivers feedback, and progressive overload runs on exactly that — you cannot add weight to the bar if  | 92 | P0 |
| 8 | `/blog/why-track-progressive-overload/` | `/progressive-overload/` | Product feature | progressive overload | 15 | fitness apps · why it matters why track progressive overload . | 92 | P0 |
| 9 | `/blog/how-to-build-muscle/` | `/progressive-overload/` | Product feature | progressive overload | 14 | to build muscle, apply progressive overload — gradually add weight or reps — across 10–20 hard sets per muscle each week, training every set within 0– | 92 | P0 |
| 10 | `/blog/apple-watch-for-lifting/` | `/progressive-overload/` | Product feature | progressive overload | 9 | it is weak at telling you what you actually lifted, which is the part that drives progressive overload . | 92 | P0 |
| 11 | `/blog/best-free-fitness-apps/` | `/progressive-overload/` | Product feature | progressive overload | 8 | the best ones show your previous performance the moment you start a lift, which is all you need to apply progressive overload. | 92 | P0 |
| 12 | `/blog/apartment-friendly-workouts/` | `/progressive-overload/` | Product feature | progressive overload | 6 | muscle responds to effort and progressive overload, not to floor space or how heavy the metal is. | 92 | P0 |
| 13 | `/compare/nishaana-vs-liftosaur/` | `/workout-tracker/` | Product feature | workout tracker | 6 | nishaana vs liftosaur at a glance answer: liftosaur is a scriptable, open-source workout tracker built for coders — you express any progressive overlo | 92 | P0 |
| 14 | `/compare/nishaana-vs-boostcamp/` | `/workout-tracker/` | Product feature | workout tracker | 6 | nishaana's free importer means trying both costs you nothing, and you can weigh the whole field on our best workout tracker apps roundup. | 92 | P0 |
| 15 | `/blog/spreadsheet-vs-app-for-lifting/` | `/analytics/` | Product feature | e1rm | 21 | an app wins on data-entry speed, auto-calculated e1rm, volume and prs, and searchable history. | 89 | P0 |
| 16 | `/blog/best-workout-apps-guide/` | `/analytics/` | Product feature | e1rm | 19 | category best for must-have features watch-outs workout logger lifters who have a plan and want to record and progress it fast set/rep/weight entry, l | 89 | P0 |
| 17 | `/blog/why-track-progressive-overload/` | `/analytics/` | Product feature | e1rm | 18 | marcus hale , phd, exercise physiology the mechanism a written log what to track load, reps, rir rolls up to volume + e1rm stall = 2-3 sessions down w | 89 | P0 |
| 18 | `/compare/nishaana-vs-stronglifts/` | `/habit-tracker/` | Product feature | daily score | 7 | nishaana is a web-first training operating system that runs in any browser, keeps routines and stats history free with no caps, ships free calculators | 86 | P0 |
| 19 | `/compare/nishaana-vs-liftosaur/` | `/habit-tracker/` | Product feature | daily score | 7 | nishaana keeps routines, custom exercises and full stats history uncapped on the free plan, and its free calculators and daily score never sit behind  | 86 | P0 |
| 20 | `/compare/nishaana-vs-trainheroic/` | `/habit-tracker/` | Product feature | daily score | 6 | training operating system for the self-directed lifter: free-forever solo tracking in any browser, a built-in program library you don't pay per progra | 86 | P0 |
| 21 | `/compare/nishaana-vs-jefit/` | `/habit-tracker/` | Product feature | daily score | 8 | it treats the free tier as a place to actually live — free calculators, auto-progression on pro, no paywall on the daily score — and it gives every tr | 86 | P0 |
| 22 | `/compare/nishaana-vs-trainerize/` | `/habit-tracker/` | Product feature | daily score | 7 | nishaana keeps routines, custom exercises and full stats history uncapped on the free plan, and its free calculators and daily score never sit behind  | 86 | P0 |
| 23 | `/compare/nishaana-vs-gravl/` | `/habit-tracker/` | Product feature | daily score | 6 | nishaana wins if you want a free, web-first tracker you drive yourself — full browser and desktop logging, free calculators and a daily score. | 86 | P0 |
| 24 | `/compare/nishaana-vs-stronglifts/` | `/workout-tracker/` | Product feature | workout tracker | 4 | weigh the whole field on our best workout tracker apps roundup or the stronglifts alternative page. | 86 | P0 |
| 25 | `/compare/nishaana-vs-caliber/` | `/workout-tracker/` | Product feature | workout tracker | 4 | nishaana's free importer means trying both costs you nothing, and you can weigh the whole field on our best workout tracker apps roundup or the calibe | 86 | P0 |
| 26 | `/compare/nishaana-vs-trainheroic/` | `/workout-tracker/` | Product feature | workout tracker | 4 | nishaana's free importer means trying both costs you nothing, and you can weigh the whole field on our best workout tracker apps roundup. | 86 | P0 |
| 27 | `/compare/nishaana-vs-trainerize/` | `/workout-tracker/` | Product feature | workout tracker | 4 | nishaana's free importer means trying it costs nothing, and you can weigh the whole field on our best workout tracker apps roundup or the trainerize a | 86 | P0 |
| 28 | `/compare/nishaana-vs-gravl/` | `/workout-tracker/` | Product feature | workout tracker | 4 | nishaana's free tier means trying the self-directed route costs you nothing, and you can weigh the whole field on our best workout tracker apps roundu | 86 | P0 |
| 29 | `/compare/nishaana-vs-alpha-progression/` | `/workout-tracker/` | Product feature | workout tracker | 4 | nishaana's free importer means trying both costs you nothing, and you can weigh the whole field on our best workout tracker apps roundup. | 86 | P0 |
| 30 | `/blog/linear-vs-undulating-periodization/` | `/glossary/hypertrophy/` | Concept | hypertrophy | 21 | meta-analyses show at most a small strength edge for undulating in trained lifters, while hypertrophy is essentially equal, so consistency matters mor | 85 | P0 |
| 31 | `/blog/running/` | `/glossary/hypertrophy/` | Concept | hypertrophy | 6 | it hits power and hypertrophy more than pure strength — and running interferes more than cycling does. | 85 | P0 |
| 32 | `/blog/how-many-sets-per-muscle-per-week/` | `/glossary/hypertrophy/` | Concept | hypertrophy | 11 | key finding "higher weekly resistance-training volumes are associated with greater muscle hypertrophy, in a graded dose-response fashion. | 85 | P0 |
| 33 | `/blog/periodization-explained/` | `/glossary/hypertrophy/` | Concept | hypertrophy | 6 | [2] that lines up with the broader hypertrophy literature: total weekly volume is the dominant driver — schoenfeld's dose-response meta-analysis found | 85 | P0 |
| 34 | `/blog/calisthenics-for-beginners/` | `/glossary/hypertrophy/` | Concept | hypertrophy | 6 | a 2017 trial found that low-load bench press and push-ups produced similar muscle hypertrophy and strength gains when matched for effort, [3] and an e | 85 | P0 |
| 35 | `/blog/3-day-split-guide/` | `/glossary/hypertrophy/` | Concept | hypertrophy | 6 | schoenfeld, ogborn and krieger's 2016 frequency meta-analysis found that, when weekly volume is equal, training a muscle twice a week produced more hy | 85 | P0 |
| 36 | `/blog/minimalist-home-gym/` | `/glossary/hypertrophy/` | Concept | hypertrophy | 6 | [2] their 2021 re-examination of the repetition continuum reached the same conclusion: comparable hypertrophy across loads from roughly 30% of your on | 85 | P0 |
| 37 | `/blog/exercise-guides/` | `/glossary/hypertrophy/` | Concept | hypertrophy | 6 | resistance training prescription for muscle function, hypertrophy, and physical performance in healthy adults: an overview of reviews (2026). | 85 | P0 |
| 38 | `/blog/weighted-calisthenics/` | `/glossary/hypertrophy/` | Concept | hypertrophy | 6 | marcus hale , phd, exercise physiology readiness standard 12-15 reps strength reps 3-6 hypertrophy reps 6-12 weekly jump ~2. | 85 | P0 |
| 39 | `/blog/best-home-gym-equipment/` | `/glossary/hypertrophy/` | Concept | hypertrophy | 6 | barbell toolkit complete full power rack with safeties, olympic barbell + full plate set, bench, adjustable dumbbells, rubber platform $1,800–$3,500 s | 85 | P0 |
| 40 | `/blog/5-day-split-guide/` | `/glossary/hypertrophy/` | Concept | hypertrophy | 15 | " weekly volume drives hypertrophy, and schoenfeld, contreras and krieger showed in trained men that higher weekly set counts produced greater muscle  | 85 | P0 |
| 41 | `/blog/hybrid-training/` | `/glossary/hypertrophy/` | Concept | hypertrophy | 9 | lecular level — endurance-driven ampk can dampen the mtor signalling that builds muscle — but across whole training studies the hit lands mostly on po | 85 | P0 |
| 42 | `/blog/periodization-explained/` | `/glossary/one-rep-max/` | Concept | 1rm | 10 | intensity (load) how heavy, as % of 1rm climbs as volume falls near a peak lets you express the fitness you built earlier. | 85 | P0 |
| 43 | `/blog/why-track-progressive-overload/` | `/glossary/one-rep-max/` | Concept | 1rm | 14 | a true stall shows up as load, reps and estimated 1rm sliding for two or three sessions in a row. | 85 | P0 |
| 44 | `/blog/mind-muscle-connection/` | `/glossary/one-rep-max/` | Concept | 1rm | 11 | y showed that simply telling lifters to emphasise their chest or their triceps on the bench press shifted activation toward whichever muscle they were | 85 | P0 |
| 45 | `/blog/powerlifting/` | `/glossary/one-rep-max/` | Concept | 1rm | 22 | here is how intensity maps to purpose across a training block: goal load reps purpose peak / test 90–100% 1rm 1–2 heaviest neural work; used only when | 85 | P0 |
| 46 | `/exercises/deficit-deadlift/` | `/glossary/one-rep-max/` | Concept | 1rm | 7 | thout the technical demands of a deficit rack pull targets the opposite end of the deadlift — the lockout — for lifters who stall at the top instead e | 85 | P0 |
| 47 | `/exercises/incline-dumbbell-curl/` | `/glossary/one-rep-max/` | Concept | 1rm | 8 | goal sets reps rest intensity strength 3–4 6–8 90 sec–2 min 75–85% of 1rm hypertrophy (muscle size) 3–4 8–12 60–90 sec 65–80% of 1rm muscular enduranc | 85 | P0 |
| 48 | `/exercises/cable-rope-hammer-curl/` | `/glossary/one-rep-max/` | Concept | 1rm | 8 | goal sets reps rest intensity strength 3–4 6–8 90 sec–2 min 75–85% of 1rm hypertrophy (muscle size) 3–4 8–12 60–90 sec 65–80% of 1rm muscular enduranc | 85 | P0 |
| 49 | `/exercises/seated-barbell-press/` | `/glossary/one-rep-max/` | Concept | 1rm | 8 | e activation a study comparing seated and standing barbell and dumbbell shoulder presses found the least stable variations produced the highest deltoi | 85 | P0 |
| 50 | `/exercises/barbell-shrug/` | `/glossary/one-rep-max/` | Concept | 1rm | 7 | und pull that trains the traps together with the delts trap bar deadlift heavily loads the traps isometrically as a byproduct of a bigger compound lif | 85 | P0 |
| 51 | `/exercises/front-squat/` | `/glossary/one-rep-max/` | Concept | 1rm | 7 | out needing a front-rack position at all leg press isolates quad loading when wrist, shoulder or ankle mobility is the limiting factor on front squatt | 85 | P0 |
| 52 | `/exercises/glute-cable-kickback/` | `/glossary/one-rep-max/` | Concept | 1rm | 6 | because it's an isolation movement, gains show up more in size and mind-muscle connection than in a big trackable 1rm. | 85 | P0 |
| 53 | `/exercises/incline-dumbbell-press/` | `/glossary/one-rep-max/` | Concept | 1rm | 7 | goal sets reps rest intensity strength 3–4 6–8 2–3 min 75–85% of 1rm hypertrophy (muscle size) 3–4 8–12 60–90 sec 65–80% of 1rm muscular endurance 2–3 | 85 | P0 |
| 54 | `/blog/best-workout-apps-guide/` | `/glossary/progressive-overload/` | Concept | progressive overload | 6 | below we break down the four app categories, the features that genuinely drive progressive overload , what to avoid, and why the right app quietly fix | 85 | P0 |
| 55 | `/exercises/single-arm-dumbbell-row/` | `/glossary/rpe/` | Concept | rpe | 8 | st intensity strength 4–5 4–6 2–3 min heavy — rpe 8–9 hypertrophy (muscle size) 3–4 8–12 60–90 sec moderate-heavy — rpe 7–8 muscular endurance 2–3 12– | 85 | P0 |
| 56 | `/exercises/dumbbell-romanian-deadlift/` | `/glossary/rpe/` | Concept | rpe | 6 | 60-90 sec moderate — rpe 7-9 muscular endurance / pattern work 2-3 12-20 45-60 sec light rpe / rir: because dumbbells limit how precisely you can micr | 85 | P0 |
| 57 | `/exercises/chin-up/` | `/glossary/rpe/` | Concept | rpe | 6 | n near-maximal effort, rpe 8–9 hypertrophy (muscle size) 3–4 6–12 90 sec–2 min rpe 7–9, close to failure building your first chin-up 3–5 assisted or n | 85 | P0 |
| 58 | `/exercises/hack-squat/` | `/glossary/rpe/` | Concept | rpe | 6 | ps rest intensity strength 3–4 4–6 2–3 min rpe 8–9 (1–2 reps in reserve) hypertrophy (muscle size) 3–4 8–12 60–90 sec rpe 7–9 endurance / quad finishe | 85 | P0 |
| 59 | `/exercises/wide-grip-lat-pulldown/` | `/glossary/rpe/` | Concept | rpe | 6 | 1rm, rpe 8–9 hypertrophy (back width) 3–4 8–15 60–90 sec rpe 7–9, 1–3 reps in reserve muscular endurance / pump 2–3 15–20 45–60 sec lighter load, full | 85 | P0 |
| 60 | `/exercises/rowing-machine/` | `/glossary/rpe/` | Concept | rpe | 6 | ilding 1 session 30–60 min n/a zone 2, ~60–70% of max heart rate interval / power work 6–10 rounds 250–500m hard / 1–2 min easy equal to or longer tha | 85 | P0 |
| 61 | `/exercises/stationary-bike/` | `/glossary/rpe/` | Concept | rpe | 7 | sustained block 15–25 min n/a zone 3–4, rpe 6–7 (comfortably hard) interval / hiit 6–10 rounds 30–60 sec hard / 60–90 sec easy equal to or longer than | 85 | P0 |
| 62 | `/exercises/lat-pulldown/` | `/glossary/rpe/` | Concept | rpe | 6 | comfortable working max hypertrophy (muscle size) 3–4 8–12 60–90 sec rpe 7–9, close to failure muscular endurance 2–3 15–20 45–60 sec rpe 6–8 rpe / ri | 85 | P0 |
| 63 | `/exercises/close-grip-lat-pulldown/` | `/glossary/rpe/` | Concept | rpe | 7 | ity strength 3-5 5-8 2-3 min heavy, rpe 8-9 hypertrophy (muscle size) 3-4 8-15 60-90 sec rpe 7-9, close to failure muscular endurance 2-3 15-20 45-60  | 85 | P0 |
| 64 | `/exercises/assault-bike/` | `/glossary/rpe/` | Concept | rpe | 7 | l to or longer than the work interval zone 4–5, rpe 8–9 finisher / emom 5–10 min 10–15 calories every minute on the minute remainder of the minute aft | 85 | P0 |
| 65 | `/exercises/burpee/` | `/glossary/rpe/` | Concept | rpe | 9 | ractice 3–4 sets 5–8 reps 60–90 sec rpe 5–6, controlled tempo muscular endurance (steady sets) 3–5 sets 10–20 reps 45–75 sec rpe 7–8 benchmark test 1  | 85 | P0 |
| 66 | `/exercises/pull-up/` | `/glossary/rpe/` | Concept | rpe | 6 | of 6–10 60–90 sec rpe 6–8, prioritize clean reps over fatigue rpe / rir: because a bodyweight pull-up can't be fine-tuned in small percentage jumps th | 85 | P0 |
| 67 | `/blog/macros-explained/` | `/glossary/tdee/` | Concept | tdee | 9 | set calories first from your tdee, then protein, then fat, and let carbs fill in whatever is left. | 85 | P0 |
| 68 | `/blog/nutrition/` | `/glossary/tdee/` | Concept | tdee | 15 | nutrition for lifters comes down to four levers: set calories from your tdee (a slight surplus to gain, a 300–500 kcal deficit to lose), eat 1. | 85 | P0 |
| 69 | `/blog/barbell-vs-dumbbell/` | `/glossary/training-volume/` | Concept | weekly volume | 11 | barbells and dumbbells build muscle about equally when you match effort and weekly volume, so the real choice is per exercise, not either-or. | 85 | P0 |
| 70 | `/blog/how-to-build-a-home-gym/` | `/glossary/training-volume/` | Concept | weekly volume | 6 | the tools change, but total weekly volume and progressive overload do not. | 85 | P0 |
| 71 | `/blog/lagging-body-parts/` | `/glossary/training-volume/` | Concept | hard sets | 18 | train it first in the week and first in the session while you are fresh, add hard sets so its weekly volume climbs toward the top of its range, and ra | 85 | P0 |
| 72 | `/blog/bodybuilding/` | `/glossary/training-volume/` | Concept | hard sets | 13 | you train each muscle with 10-20 hard sets a week, eat in a controlled surplus to add muscle, then a deficit to reveal it, cycling between the two aro | 85 | P0 |
| 73 | `/blog/minimalist-home-gym/` | `/glossary/training-volume/` | Concept | weekly volume | 8 | effort near failure, progressive overload and enough weekly volume build muscle — and none of those require machines. | 85 | P0 |
| 74 | `/blog/home-gym-on-a-budget/` | `/glossary/training-volume/` | Concept | training volume | 6 | dose-response relationship between weekly resistance training volume and increases in muscle mass: a systematic review and meta-analysis (2017). | 85 | P0 |
| 75 | `/blog/garage-gym-setup/` | `/glossary/training-volume/` | Concept | weekly volume | 8 | log your sets so each week has a number to beat — the nishaana workout tracker surfaces your last session and counts your weekly volume per muscle. | 85 | P0 |
| 76 | `/blog/adjustable-dumbbells-guide/` | `/glossary/training-volume/` | Concept | weekly volume | 7 | effort and weekly volume are. | 85 | P0 |
| 77 | `/blog/grip-strength-training/` | `/glossary/training-volume/` | Concept | hard sets | 6 | train it 2–3 times a week with dead hangs, loaded carries, heavy barbell holds and plate pinches — 4–8 hard sets total, placed at the end of your sess | 85 | P0 |
| 78 | `/blog/doms-explained/` | `/glossary/training-volume/` | Concept | weekly volume | 6 | the honest signals are whether your loads, reps, and weekly volume are trending up over time — which is exactly what progressive overload tracks. | 85 | P0 |
| 79 | `/blog/how-long-to-build-muscle/` | `/glossary/training-volume/` | Concept | weekly volume | 10 | second, the training that works in year one stops being novel, and you need more weekly volume and sharper progressive overload to force the same adap | 85 | P0 |
| 80 | `/blog/body-recomposition/` | `/glossary/training-volume/` | Concept | weekly volume | 6 | schoenfeld's 2017 dose-response meta-analysis tied higher weekly volume to more muscle, and that relationship still holds when you are eating at maint | 85 | P0 |
| 81 | `/blog/3-day-split-guide/` | `/programs/push-pull-legs/` | Program | push/pull/legs | 8 | a 3-day split works best as three full-body sessions (a, b and c), not a 3-day push/pull/legs. | 85 | P0 |
| 82 | `/blog/best-workout-split/` | `/programs/push-pull-legs/` | Program | push/pull/legs | 20 | full-body works for 2–3 days, upper/lower for 4, and push/pull/legs for 5–6. | 85 | P0 |
| 83 | `/blog/5-day-split-guide/` | `/programs/push-pull-legs/` | Program | push/pull/legs | 8 | a 5-day split trains five days a week, usually by combining upper/lower with push/pull/legs so each muscle is hit twice. | 85 | P0 |
| 84 | `/blog/ppl-vs-upper-lower/` | `/programs/push-pull-legs/` | Program | push/pull/legs | 12 | upper/lower splits training into upper-body and lower-body days; push/pull/legs (ppl) splits it into pushing, pulling and leg days. | 85 | P0 |
| 85 | `/blog/workout-programs/` | `/programs/push-pull-legs/` | Program | push/pull/legs | 11 | cs) credential and have written training programs for thousands of lifters inside nishaana — from first-week beginners to intermediates trying to pick | 85 | P0 |
| 86 | `/blog/how-many-days-to-train/` | `/programs/push-pull-legs/` | Program | push/pull/legs | 11 | beginners do best on 2-3 full-body days; intermediates chasing size fit well at 4 days on an upper/lower split; advanced bodybuilders often run 5-6 da | 85 | P0 |
| 87 | `/blog/4-day-split-guide/` | `/programs/upper-lower/` | Program | upper/lower split | 8 | the most effective setup is an upper/lower split run twice — two upper days and two lower days. | 85 | P0 |
| 88 | `/compare/best-ai-workout-apps/` | `/coaching/` | Product feature | ai coach | 5 | o beat next ai coach on pro reads your real logged numbers; daily 0–100 score newer, so a smaller community than fitbod or jefit apple watch app is on | 84 | P0 |
| 89 | `/tools/e1rm-calculator/` | `/analytics/` | Product feature | e1rm | 20 | free tool e1rm calculator — your estimated 1rm . | 83 | P0 |
| 90 | `/blog/mind-muscle-connection/` | `/glossary/progressive-overload/` | Concept | progressive overload | 5 | this is a modest multiplier layered on top of the real drivers of growth — weekly volume , effort, and progressive overload . | 83 | P0 |
| 91 | `/exercises/crunch/` | `/glossary/progressive-overload/` | Concept | progressive overload | 5 | ng high volume with poor form to 'burn fat' — focus on a controlled, moderate number of quality reps — spot-reducing fat with ab exercises isn't suppo | 83 | P0 |
| 92 | `/compare/nishaana-vs-caliber/` | `/glossary/tdee/` | Concept | tdee | 5 | it keeps the free tier uncapped, ships free 1rm , tdee and macro calculators, and gives every training day a 0–100 score. | 83 | P0 |
| 93 | `/compare/nishaana-vs-liftosaur/` | `/glossary/tdee/` | Concept | tdee | 5 | the difference is you never learn a scripting language: it keeps the free tier uncapped, ships free 1rm , tdee and macro calculators, and gives every  | 83 | P0 |
| 94 | `/compare/nishaana-vs-trainerize/` | `/glossary/tdee/` | Concept | tdee | 5 | it keeps the free tier uncapped, ships free 1rm , tdee and macro calculators, and gives every training day a 0–100 score. | 83 | P0 |
| 95 | `/compare/nishaana-vs-gravl/` | `/glossary/tdee/` | Concept | tdee | 5 | it keeps the free tier uncapped, ships free 1rm , tdee and macro calculators, and gives every training day a 0–100 score. | 83 | P0 |
| 96 | `/compare/nishaana-vs-alpha-progression/` | `/glossary/tdee/` | Concept | tdee | 5 | it keeps the free tier uncapped, ships free 1rm , tdee and macro calculators, and gives every training day a 0–100 score. | 83 | P0 |
| 97 | `/` | `/habit-tracker/` | Product feature | daily score | 8 | so we built the single place that tracks every lift, meal, habit and night of sleep, and turns it all into one daily score you can act on. | 83 | P0 |
| 98 | `/blog/how-to-build-your-own-program/` | `/programs/push-pull-legs/` | Program | push/pull/legs | 5 | 2 pick a split match a split to your days: full-body for 3, upper/lower for 4, push/pull/legs for 6. | 83 | P0 |
| 99 | `/blog/how-to-build-your-own-program/` | `/glossary/deload/` | Concept | deload | 6 | then plan warm-ups: two to three ramp-up sets before heavy lifts, and a lighter deload week every four to eight weeks to clear fatigue. | 82 | P0 |
| 100 | `/blog/workout-programs/` | `/glossary/deload/` | Concept | deload | 6 | pick a split, assign 10–20 weekly sets per muscle, choose one or two compounds plus one or two isolations each, set rep ranges to your goal, add a pro | 82 | P0 |
### Top tool/calculator opportunities (all found)

| # | Source | Target | Rel | Anchor phrase | × | Existing sentence (verbatim, lowercased by parser) | Score | P |
|---|---|---|---|---|---|---|---|---|
| 1 | `/compare/nishaana-vs-stronglifts/` | `/tools/plate-calculator/` | Tool | plate calculator | 4 | 99/year (with a 7-day trial) to add assistance exercises, advanced timers, a plate calculator and analytics. | 80 | P0 |
| 2 | `/compare/nishaana-vs-boostcamp/` | `/tools/plate-calculator/` | Tool | plate calculator | 4 | [1] its logging includes rest timers, a plate calculator, rpe/rir, supersets and drop sets, and mid-workout swaps. | 80 | P0 |
| 3 | `/tools/e1rm-calculator/` | `/tools/rpe-calculator/` | Tool | rpe chart | 5 | enter a weight and reps for a formula-based estimate, or add an rpe rating to use the zourdos rpe chart for a sharper, auto-regulated number. | 77 | P1 |
| 4 | `/glossary/omad/` | `/tools/tdee-calculator/` | Tool | tdee calculator | 1 | start free related terms 16:8 fasting intermittent fasting energy balance caloric deficit protein tdee calculator intermittent fasting guide all terms | 71 | P1 |
| 5 | `/tools/bulking-calorie-calculator/` | `/tools/calorie-calculator/` | Tool | calorie calculator | 3 | free tool bulking calorie calculator — your surplus target . | 68 | P2 |
| 6 | `/tools/cutting-calorie-calculator/` | `/tools/calorie-calculator/` | Tool | calorie calculator | 3 | free tool cutting calorie calculator — your fat-loss target . | 68 | P2 |
| 7 | `/glossary/macronutrient-ratio/` | `/tools/macro-calculator/` | Tool | macro calculator | 1 | start free related terms macros macro split flexible dieting energy balance maintenance calories macro calculator how to set your macros all terms mac | 68 | P2 |
| 8 | `/glossary/energy-balance/` | `/tools/tdee-calculator/` | Tool | tdee calculator | 1 | start free related terms calorie deficit total daily energy expenditure (tdee) non-exercise activity thermogenesis (neat) thermic effect of food maint | 68 | P2 |
| 9 | `/glossary/thermic-effect-of-food/` | `/tools/tdee-calculator/` | Tool | tdee calculator | 1 | start free related terms energy balance non-exercise activity thermogenesis (neat) resting metabolic rate high-protein diet tdee calculator how metabo | 68 | P2 |
| 10 | `/glossary/empty-calories/` | `/tools/tdee-calculator/` | Tool | tdee calculator | 1 | start free related terms calorie density micronutrients carbohydrates calorie glycemic index tdee calculator nutrient density explained all terms empt | 68 | P2 |
| 11 | `/glossary/rmr/` | `/tools/tdee-calculator/` | Tool | tdee calculator | 1 | start free related terms bmr (basal metabolic rate) tdee (total daily energy expenditure) energy balance thermic effect of food maintenance calories t | 68 | P2 |
| 12 | `/glossary/caloric-surplus/` | `/tools/calorie-calculator/` | Tool | calorie calculator | 1 | start free related terms tdee bmr positive energy balance bulking calorie calculator how to build muscle all terms caloric surplus faq how big should  | 65 | P2 |
| 13 | `/glossary/fat-burner/` | `/tools/calorie-calculator/` | Tool | calorie calculator | 1 | start free related terms thermogenic caffeine caloric deficit cutting calorie calculator how to lose fat: the complete guide all terms fat burner faq  | 65 | P2 |
| 14 | `/glossary/flexible-dieting/` | `/tools/macro-calculator/` | Tool | macro calculator | 1 | start free related terms energy balance macro split clean eating calorie tdee tdee and macro calculator how to count macros all terms flexible dieting | 65 | P2 |
| 15 | `/glossary/maintenance-phase/` | `/tools/tdee-calculator/` | Tool | tdee calculator | 1 | pubmed 28925405 tdee calculator: how to find your maintenance calories. | 65 | P2 |
| 16 | `/glossary/lean-bulk/` | `/tools/tdee-calculator/` | Tool | tdee calculator | 1 | how to apply it set a modest surplus: add 200-300 kcal to your maintenance calories (found via a tdee calculator) rather than guessing — this is the s | 65 | P2 |
| 17 | `/compare/best-powerlifting-apps/` | `/tools/plate-calculator/` | Tool | plate calculator | 2 | 99/yr free library of proven coach programs — wendler 5/3/1, nsuns, sheiko, madcow rpe/rir logging, rest timers and plate calculator built in program- | 64 | P2 |
| 18 | `/glossary/tdee/` | `/tools/bmr-calculator/` | Tool | bmr calculator | 1 | how to apply it estimate your bmr first: use the mifflin-st jeor equation (or the bmr calculator) with your current weight, height, age, and sex. | 62 | P2 |
| 19 | `/glossary/maintenance-calories/` | `/tools/calorie-calculator/` | Tool | calorie calculator | 1 | ol of energy expenditure in humans endotext, ncbi bookshelf (nih) factors affecting energy expenditure and requirements (dietary reference intakes for | 62 | P2 |
| 20 | `/compare/strong-vs-alpha-progression/` | `/tools/plate-calculator/` | Tool | plate calculator | 1 | pro removes the routine cap and adds body-measurement charts, plate calculator and extra data views. | 62 | P2 |
| 21 | `/compare/strong-vs-caliber/` | `/tools/plate-calculator/` | Tool | plate calculator | 1 | pro removes the routine cap and adds body-measurement charts, plate calculator and extra data views. | 62 | P2 |
| 22 | `/compare/hevy-vs-boostcamp/` | `/tools/plate-calculator/` | Tool | plate calculator | 1 | nmatched: it ships famous, battle-tested programs from names like jim wendler, eric helms and alberto nuñez for free, and logging happens inside that  | 62 | P2 |

### Top 50 product-authority opportunities

| # | Source | Target | Rel | Anchor phrase | × | Existing sentence (verbatim, lowercased by parser) | Score | P |
|---|---|---|---|---|---|---|---|---|
| 1 | `/blog/spreadsheet-vs-app-for-lifting/` | `/progressive-overload/` | Product feature | progressive overload | 7 | the reason to track at all is progressive overload : you cannot deliberately beat last week if you do not know last week. | 92 | P0 |
| 2 | `/blog/how-to-track-workouts/` | `/progressive-overload/` | Product feature | progressive overload | 12 | this guide covers exactly what to log, how a log forces progressive overload , which method to pick, and how to read your own data — and you can do al | 92 | P0 |
| 3 | `/blog/best-workout-apps-guide/` | `/progressive-overload/` | Product feature | progressive overload | 6 | below we break down the four app categories, the features that genuinely drive progressive overload , what to avoid, and why the right app quietly fix | 92 | P0 |
| 4 | `/blog/barbell-vs-dumbbell/` | `/progressive-overload/` | Product feature | progressive overload | 7 | dumbbells jump in bigger chunks, so on a barbell it is far easier to nudge the load up a hair and keep progressive overload rolling. | 92 | P0 |
| 5 | `/blog/periodization-explained/` | `/progressive-overload/` | Product feature | progressive overload | 7 | the through-line is progressive overload : periodization is really just a schedule for how training volume and load climb over months, with planned li | 92 | P0 |
| 6 | `/blog/muscle-building-for-skinny-guys/` | `/progressive-overload/` | Product feature | progressive overload | 10 | 2 g of protein per kg, three to four sessions of heavy compound lifts with progressive overload, and managing the high everyday movement that quietly  | 92 | P0 |
| 7 | `/blog/fitness-apps/` | `/progressive-overload/` | Product feature | progressive overload | 10 | tracking works because it forces attention and delivers feedback, and progressive overload runs on exactly that — you cannot add weight to the bar if  | 92 | P0 |
| 8 | `/blog/why-track-progressive-overload/` | `/progressive-overload/` | Product feature | progressive overload | 15 | fitness apps · why it matters why track progressive overload . | 92 | P0 |
| 9 | `/blog/how-to-build-muscle/` | `/progressive-overload/` | Product feature | progressive overload | 14 | to build muscle, apply progressive overload — gradually add weight or reps — across 10–20 hard sets per muscle each week, training every set within 0– | 92 | P0 |
| 10 | `/blog/apple-watch-for-lifting/` | `/progressive-overload/` | Product feature | progressive overload | 9 | it is weak at telling you what you actually lifted, which is the part that drives progressive overload . | 92 | P0 |
| 11 | `/compare/nishaana-vs-liftosaur/` | `/workout-tracker/` | Product feature | workout tracker | 6 | nishaana vs liftosaur at a glance answer: liftosaur is a scriptable, open-source workout tracker built for coders — you express any progressive overlo | 92 | P0 |
| 12 | `/compare/nishaana-vs-boostcamp/` | `/workout-tracker/` | Product feature | workout tracker | 6 | nishaana's free importer means trying both costs you nothing, and you can weigh the whole field on our best workout tracker apps roundup. | 92 | P0 |
| 13 | `/blog/spreadsheet-vs-app-for-lifting/` | `/analytics/` | Product feature | e1rm | 21 | an app wins on data-entry speed, auto-calculated e1rm, volume and prs, and searchable history. | 89 | P0 |
| 14 | `/blog/best-workout-apps-guide/` | `/analytics/` | Product feature | e1rm | 19 | category best for must-have features watch-outs workout logger lifters who have a plan and want to record and progress it fast set/rep/weight entry, l | 89 | P0 |
| 15 | `/blog/why-track-progressive-overload/` | `/analytics/` | Product feature | e1rm | 18 | marcus hale , phd, exercise physiology the mechanism a written log what to track load, reps, rir rolls up to volume + e1rm stall = 2-3 sessions down w | 89 | P0 |
| 16 | `/compare/nishaana-vs-stronglifts/` | `/habit-tracker/` | Product feature | daily score | 7 | nishaana is a web-first training operating system that runs in any browser, keeps routines and stats history free with no caps, ships free calculators | 86 | P0 |
| 17 | `/compare/nishaana-vs-liftosaur/` | `/habit-tracker/` | Product feature | daily score | 7 | nishaana keeps routines, custom exercises and full stats history uncapped on the free plan, and its free calculators and daily score never sit behind  | 86 | P0 |
| 18 | `/compare/nishaana-vs-trainheroic/` | `/habit-tracker/` | Product feature | daily score | 6 | training operating system for the self-directed lifter: free-forever solo tracking in any browser, a built-in program library you don't pay per progra | 86 | P0 |
| 19 | `/compare/nishaana-vs-jefit/` | `/habit-tracker/` | Product feature | daily score | 8 | it treats the free tier as a place to actually live — free calculators, auto-progression on pro, no paywall on the daily score — and it gives every tr | 86 | P0 |
| 20 | `/compare/nishaana-vs-trainerize/` | `/habit-tracker/` | Product feature | daily score | 7 | nishaana keeps routines, custom exercises and full stats history uncapped on the free plan, and its free calculators and daily score never sit behind  | 86 | P0 |
| 21 | `/compare/nishaana-vs-gravl/` | `/habit-tracker/` | Product feature | daily score | 6 | nishaana wins if you want a free, web-first tracker you drive yourself — full browser and desktop logging, free calculators and a daily score. | 86 | P0 |
| 22 | `/compare/nishaana-vs-stronglifts/` | `/workout-tracker/` | Product feature | workout tracker | 4 | weigh the whole field on our best workout tracker apps roundup or the stronglifts alternative page. | 86 | P0 |
| 23 | `/compare/nishaana-vs-caliber/` | `/workout-tracker/` | Product feature | workout tracker | 4 | nishaana's free importer means trying both costs you nothing, and you can weigh the whole field on our best workout tracker apps roundup or the calibe | 86 | P0 |
| 24 | `/compare/nishaana-vs-trainheroic/` | `/workout-tracker/` | Product feature | workout tracker | 4 | nishaana's free importer means trying both costs you nothing, and you can weigh the whole field on our best workout tracker apps roundup. | 86 | P0 |
| 25 | `/compare/nishaana-vs-trainerize/` | `/workout-tracker/` | Product feature | workout tracker | 4 | nishaana's free importer means trying it costs nothing, and you can weigh the whole field on our best workout tracker apps roundup or the trainerize a | 86 | P0 |
| 26 | `/compare/nishaana-vs-gravl/` | `/workout-tracker/` | Product feature | workout tracker | 4 | nishaana's free tier means trying the self-directed route costs you nothing, and you can weigh the whole field on our best workout tracker apps roundu | 86 | P0 |
| 27 | `/compare/nishaana-vs-alpha-progression/` | `/workout-tracker/` | Product feature | workout tracker | 4 | nishaana's free importer means trying both costs you nothing, and you can weigh the whole field on our best workout tracker apps roundup. | 86 | P0 |
| 28 | `/compare/best-ai-workout-apps/` | `/coaching/` | Product feature | ai coach | 5 | o beat next ai coach on pro reads your real logged numbers; daily 0–100 score newer, so a smaller community than fitbod or jefit apple watch app is on | 84 | P0 |
| 29 | `/tools/e1rm-calculator/` | `/analytics/` | Product feature | e1rm | 20 | free tool e1rm calculator — your estimated 1rm . | 83 | P0 |
| 30 | `/` | `/habit-tracker/` | Product feature | daily score | 8 | so we built the single place that tracks every lift, meal, habit and night of sleep, and turns it all into one daily score you can act on. | 83 | P0 |
| 31 | `/compare/best-bodybuilding-apps/` | `/nutrition-tracker/` | Product feature | nutrition tracker | 5 | we rewarded apps that pair training with macros and a nutrition tracker, and free calculators (tdee, macros) so you are not juggling three apps. | 81 | P0 |
| 32 | `/` | `/coaching/` | Product feature | ai coach | 4 | 1rm 74kg bodyweight 75 → 70kg −5kg protein consistency 90% this week m t w t f s s target 160g 6/7 days hit ai coach a coach who actually knows your n | 80 | P0 |
| 33 | `/community/logs/` | `/workout-tracker/` | Product feature | workout log | 4 | a public workout log is one of your real nishaana sessions — every exercise, set, rep and weight — on a clean, shareable page. | 80 | P0 |
| 34 | `/coaching/` | `/analytics/` | Product feature | e1rm | 7 | looking at your last 6 weeks: squat e1rm is up 8%, but bench stalled at 80 kg × 5 twice. | 79 | P1 |
| 35 | `/compare/nishaana-vs-liftosaur/` | `/coaching/` | Product feature | ai coach | 3 | 99/year for the ai coach and deeper analytics. | 78 | P1 |
| 36 | `/pricing/` | `/workout-tracker/` | Product feature | workout logging | 4 | nishaana is free forever for workout logging, your daily score, programs and every calculator — no card required. | 76 | P1 |
| 37 | `/compare/nishaana-vs-hevy/` | `/habit-tracker/` | Product feature | daily score | 3 | nishaana keeps routines, custom exercises and full stats history uncapped on the free plan, and its free calculators and daily score never sit behind  | 75 | P1 |
| 38 | `/compare/nishaana-vs-caliber/` | `/habit-tracker/` | Product feature | daily score | 3 | nishaana keeps routines, custom exercises and full stats history uncapped on the free plan, and its free calculators and daily score never sit behind  | 75 | P1 |
| 39 | `/compare/nishaana-vs-fitbod/` | `/habit-tracker/` | Product feature | daily score | 3 | [1] nishaana keeps full logging, programs and its free calculators and daily score free forever, with no routine, exercise or history caps. | 75 | P1 |
| 40 | `/blog/whoop-vs-oura/` | `/sleep-tracker/` | Product feature | sleep tracking | 3 | how do they compare for sleep tracking? | 75 | P1 |
| 41 | `/compare/best-powerlifting-apps/` | `/analytics/` | Product feature | e1rm | 3 | strength math (1rm, wilks, dots) a powerlifting app should compute e1rm and score your total. | 72 | P1 |
| 42 | `/compare/caliber-alternative/` | `/coaching/` | Product feature | ai coach | 3 | 99/year) adds the ai coach and adaptive programming — still a fraction of a human-coaching subscription. | 72 | P1 |
| 43 | `/blog/fitness-technology/` | `/sleep-tracker/` | Product feature | sleep tracker | 2 | the sleep of the ring: comparison of the ōura sleep tracker against polysomnography (2019). | 70 | P1 |
| 44 | `/blog/best-wearables-for-gym/` | `/sleep-tracker/` | Product feature | sleep tracking | 2 | in a strength context a wearable adds three real things: heart rate during supersets and conditioning, an overnight read on recovery through hrv and r | 70 | P1 |
| 45 | `/blog/best-fitness-trackers/` | `/sleep-tracker/` | Product feature | sleep tracking | 2 | physique athletes benefit from a wrist wearable with strong sleep tracking. | 70 | P1 |
| 46 | `/blog/heart-rate-monitors-guide/` | `/sleep-tracker/` | Product feature | sleep tracking | 2 | wrist optical (ppg) good at rest and steady cardio; weaker in intervals and lifting all-day hr, easy runs, convenience, sleep tracking lags fast chang | 70 | P1 |
| 47 | `/blog/body-recomposition/` | `/analytics/` | Product feature | volume trends | 1 | set your protein and calories, log every set, and let nishaana track the strength and volume trends the scale can not show — free in your browser, no  | 68 | P2 |
| 48 | `/coach-dashboard/` | `/analytics/` | Product feature | e1rm | 3 | ppl · week 6 at risk adherence 54% last session 5 days ago e1rm trend flat “missed legs twice — want to drop to 3 days this week? | 68 | P2 |
| 49 | `/compare/nishaana-vs-stronglifts/` | `/coaching/` | Product feature | ai coach | 1 | 99/year) adds the ai coach, adaptive programming and deeper analytics — a bit more than stronglifts pro annually, but for a much broader tool. | 68 | P2 |
| 50 | `/compare/nishaana-vs-boostcamp/` | `/coaching/` | Product feature | ai coach | 1 | 99/year) adds the ai coach, adaptive programming and deeper analytics — and comes in below boostcamp pro on annual price. | 68 | P2 |

### Commercial & migration opportunities (all found)

| # | Source | Target | Rel | Anchor phrase | × | Existing sentence (verbatim, lowercased by parser) | Score | P |
|---|---|---|---|---|---|---|---|---|
| 1 | `/compare/strong-vs-caliber/` | `/pricing/` | Commercial | free forever | 5 | strong vs caliber at a glance answer: strong is a fast, minimalist workout logger with a free forever tier and an excellent apple watch app — you brin | 81 | P0 |
| 2 | `/` | `/pricing/` | Commercial | free forever | 4 | log your first set free forever plan. | 77 | P1 |
| 3 | `/compare/strong-vs-alpha-progression/` | `/pricing/` | Commercial | free forever | 4 | feature strong alpha progression free tier free forever (3-routine cap) limited free / trial paid price $4. | 77 | P1 |
| 4 | `/compare/strong-vs-stronglifts/` | `/pricing/` | Commercial | free forever | 3 | feature strong stronglifts free tier free forever, unlimited logging · 3-routine cap free (core 5x5) + pro paid price $4. | 72 | P1 |
| 5 | `/compare/strong-vs-boostcamp/` | `/pricing/` | Commercial | free forever | 3 | feature strong boostcamp free tier free forever, unlimited logging · 3-routine cap free — no paywall on programs paid price $4. | 72 | P1 |
| 6 | `/compare/strong-vs-fitbod/` | `/pricing/` | Commercial | free forever | 3 | feature strong fitbod free tier free forever, unlimited logging · 3-routine cap 7-day trial only (3 workouts), then paid paid price $4. | 72 | P1 |
| 7 | `/compare/hevy-vs-strong/` | `/pricing/` | Commercial | free forever | 2 | feature hevy strong free tier free with limits (4 routines · 7 custom exercises · 3-mo stats) free forever, unlimited logging · gated at 3 routines pa | 67 | P2 |
| 8 | `/compare/strong-vs-jefit/` | `/pricing/` | Commercial | free forever | 2 | feature strong jefit free tier free forever, unlimited logging · 3-routine cap generous free (full 1,400+ library · unlimited logging) paid price $4. | 67 | P2 |
| 9 | `/workout-tracker/` | `/pricing/` | Commercial | free forever | 3 | — it sets the next target for you last workout auto-fills — confirm and log in two taps plan on desktop, log at the rack, sync instantly start free im | 65 | P2 |
| 10 | `/compare/nishaana-vs-strong/` | `/import/` | Migration | import from strong | 1 |  | 62 | P2 |
| 11 | `/compare/fitbod-vs-boostcamp/` | `/pricing/` | Commercial | free forever | 1 | you can run 5/3/1, nsuns or a ppl split for free forever, with logging, rest timers and plate calc included; pro only adds extra analytics. | 62 | P2 |
| 12 | `/habit-tracker/` | `/pricing/` | Commercial | free forever | 2 | " start free see all features ★★★★★ free forever plan · no card · works in the browser today · tuesday 41-day streak 87 / 100 you're winning today. | 60 | P3 |
| 13 | `/progressive-overload/` | `/pricing/` | Commercial | free forever | 2 | he exact weight and reps to beat linear, percentage or rpe progression, matched to your program auto-deloads when you stall, so you never burn out sta | 60 | P3 |
| 14 | `/compare/` | `/pricing/` | Commercial | free forever | 1 | web-first, no download, free forever to start. | 59 | P3 |
| 15 | `/sleep-tracker/` | `/pricing/` | Commercial | free forever | 2 |  | 57 | P3 |
| 16 | `/nutrition-tracker/` | `/pricing/` | Commercial | free forever | 2 |  | 57 | P3 |
| 17 | `/analytics/` | `/pricing/` | Commercial | free forever | 2 |  | 57 | P3 |
| 18 | `/recovery-tracker/` | `/pricing/` | Commercial | free forever | 2 |  | 57 | P3 |
| 19 | `/compare/best-workout-tracker-apps/` | `/import/` | Migration | import from hevy | 1 |  | 56 | P3 |
| 20 | `/community/` | `/pricing/` | Commercial | free forever | 1 |  | 56 | P3 |
| 21 | `/pricing/` | `/import/` | Migration | import from strong | 1 | rkout history 90 days unlimited adaptive auto-progression — ai coach (knows your real numbers) — full strength analytics & e1rm trends — nutrition & m | 55 | P3 |
| 22 | `/ios-app/` | `/pricing/` | Commercial | free forever | 1 | h your last numbers pre-filled auto-progression tells you the exact weight to beat same account on web, android and apple watch — always in sync try f | 55 | P3 |
| 23 | `/android-app/` | `/pricing/` | Commercial | free forever | 1 | th your last numbers pre-filled auto-progression tells you the exact weight to beat same account on web, iphone and apple watch — always in sync try f | 55 | P3 |
| 24 | `/import/` | `/pricing/` | Commercial | free forever | 1 | importing your history is free, and workout logging on nishaana is free forever — no card required to bring your data across. | 55 | P3 |

### Top 50 topical-authority opportunities

| # | Source | Target | Rel | Anchor phrase | × | Existing sentence (verbatim, lowercased by parser) | Score | P |
|---|---|---|---|---|---|---|---|---|
| 1 | `/blog/linear-vs-undulating-periodization/` | `/glossary/hypertrophy/` | Concept | hypertrophy | 21 | meta-analyses show at most a small strength edge for undulating in trained lifters, while hypertrophy is essentially equal, so consistency matters mor | 85 | P0 |
| 2 | `/blog/running/` | `/glossary/hypertrophy/` | Concept | hypertrophy | 6 | it hits power and hypertrophy more than pure strength — and running interferes more than cycling does. | 85 | P0 |
| 3 | `/blog/how-many-sets-per-muscle-per-week/` | `/glossary/hypertrophy/` | Concept | hypertrophy | 11 | key finding "higher weekly resistance-training volumes are associated with greater muscle hypertrophy, in a graded dose-response fashion. | 85 | P0 |
| 4 | `/blog/periodization-explained/` | `/glossary/hypertrophy/` | Concept | hypertrophy | 6 | [2] that lines up with the broader hypertrophy literature: total weekly volume is the dominant driver — schoenfeld's dose-response meta-analysis found | 85 | P0 |
| 5 | `/blog/calisthenics-for-beginners/` | `/glossary/hypertrophy/` | Concept | hypertrophy | 6 | a 2017 trial found that low-load bench press and push-ups produced similar muscle hypertrophy and strength gains when matched for effort, [3] and an e | 85 | P0 |
| 6 | `/blog/3-day-split-guide/` | `/glossary/hypertrophy/` | Concept | hypertrophy | 6 | schoenfeld, ogborn and krieger's 2016 frequency meta-analysis found that, when weekly volume is equal, training a muscle twice a week produced more hy | 85 | P0 |
| 7 | `/blog/periodization-explained/` | `/glossary/one-rep-max/` | Concept | 1rm | 10 | intensity (load) how heavy, as % of 1rm climbs as volume falls near a peak lets you express the fitness you built earlier. | 85 | P0 |
| 8 | `/blog/why-track-progressive-overload/` | `/glossary/one-rep-max/` | Concept | 1rm | 14 | a true stall shows up as load, reps and estimated 1rm sliding for two or three sessions in a row. | 85 | P0 |
| 9 | `/blog/mind-muscle-connection/` | `/glossary/one-rep-max/` | Concept | 1rm | 11 | y showed that simply telling lifters to emphasise their chest or their triceps on the bench press shifted activation toward whichever muscle they were | 85 | P0 |
| 10 | `/blog/powerlifting/` | `/glossary/one-rep-max/` | Concept | 1rm | 22 | here is how intensity maps to purpose across a training block: goal load reps purpose peak / test 90–100% 1rm 1–2 heaviest neural work; used only when | 85 | P0 |
| 11 | `/exercises/deficit-deadlift/` | `/glossary/one-rep-max/` | Concept | 1rm | 7 | thout the technical demands of a deficit rack pull targets the opposite end of the deadlift — the lockout — for lifters who stall at the top instead e | 85 | P0 |
| 12 | `/exercises/incline-dumbbell-curl/` | `/glossary/one-rep-max/` | Concept | 1rm | 8 | goal sets reps rest intensity strength 3–4 6–8 90 sec–2 min 75–85% of 1rm hypertrophy (muscle size) 3–4 8–12 60–90 sec 65–80% of 1rm muscular enduranc | 85 | P0 |
| 13 | `/blog/best-workout-apps-guide/` | `/glossary/progressive-overload/` | Concept | progressive overload | 6 | below we break down the four app categories, the features that genuinely drive progressive overload , what to avoid, and why the right app quietly fix | 85 | P0 |
| 14 | `/exercises/single-arm-dumbbell-row/` | `/glossary/rpe/` | Concept | rpe | 8 | st intensity strength 4–5 4–6 2–3 min heavy — rpe 8–9 hypertrophy (muscle size) 3–4 8–12 60–90 sec moderate-heavy — rpe 7–8 muscular endurance 2–3 12– | 85 | P0 |
| 15 | `/exercises/dumbbell-romanian-deadlift/` | `/glossary/rpe/` | Concept | rpe | 6 | 60-90 sec moderate — rpe 7-9 muscular endurance / pattern work 2-3 12-20 45-60 sec light rpe / rir: because dumbbells limit how precisely you can micr | 85 | P0 |
| 16 | `/exercises/chin-up/` | `/glossary/rpe/` | Concept | rpe | 6 | n near-maximal effort, rpe 8–9 hypertrophy (muscle size) 3–4 6–12 90 sec–2 min rpe 7–9, close to failure building your first chin-up 3–5 assisted or n | 85 | P0 |
| 17 | `/exercises/hack-squat/` | `/glossary/rpe/` | Concept | rpe | 6 | ps rest intensity strength 3–4 4–6 2–3 min rpe 8–9 (1–2 reps in reserve) hypertrophy (muscle size) 3–4 8–12 60–90 sec rpe 7–9 endurance / quad finishe | 85 | P0 |
| 18 | `/exercises/wide-grip-lat-pulldown/` | `/glossary/rpe/` | Concept | rpe | 6 | 1rm, rpe 8–9 hypertrophy (back width) 3–4 8–15 60–90 sec rpe 7–9, 1–3 reps in reserve muscular endurance / pump 2–3 15–20 45–60 sec lighter load, full | 85 | P0 |
| 19 | `/exercises/rowing-machine/` | `/glossary/rpe/` | Concept | rpe | 6 | ilding 1 session 30–60 min n/a zone 2, ~60–70% of max heart rate interval / power work 6–10 rounds 250–500m hard / 1–2 min easy equal to or longer tha | 85 | P0 |
| 20 | `/blog/macros-explained/` | `/glossary/tdee/` | Concept | tdee | 9 | set calories first from your tdee, then protein, then fat, and let carbs fill in whatever is left. | 85 | P0 |
| 21 | `/blog/nutrition/` | `/glossary/tdee/` | Concept | tdee | 15 | nutrition for lifters comes down to four levers: set calories from your tdee (a slight surplus to gain, a 300–500 kcal deficit to lose), eat 1. | 85 | P0 |
| 22 | `/blog/barbell-vs-dumbbell/` | `/glossary/training-volume/` | Concept | weekly volume | 11 | barbells and dumbbells build muscle about equally when you match effort and weekly volume, so the real choice is per exercise, not either-or. | 85 | P0 |
| 23 | `/blog/how-to-build-a-home-gym/` | `/glossary/training-volume/` | Concept | weekly volume | 6 | the tools change, but total weekly volume and progressive overload do not. | 85 | P0 |
| 24 | `/blog/lagging-body-parts/` | `/glossary/training-volume/` | Concept | hard sets | 18 | train it first in the week and first in the session while you are fresh, add hard sets so its weekly volume climbs toward the top of its range, and ra | 85 | P0 |
| 25 | `/blog/bodybuilding/` | `/glossary/training-volume/` | Concept | hard sets | 13 | you train each muscle with 10-20 hard sets a week, eat in a controlled surplus to add muscle, then a deficit to reveal it, cycling between the two aro | 85 | P0 |
| 26 | `/blog/minimalist-home-gym/` | `/glossary/training-volume/` | Concept | weekly volume | 8 | effort near failure, progressive overload and enough weekly volume build muscle — and none of those require machines. | 85 | P0 |
| 27 | `/blog/home-gym-on-a-budget/` | `/glossary/training-volume/` | Concept | training volume | 6 | dose-response relationship between weekly resistance training volume and increases in muscle mass: a systematic review and meta-analysis (2017). | 85 | P0 |
| 28 | `/blog/3-day-split-guide/` | `/programs/push-pull-legs/` | Program | push/pull/legs | 8 | a 3-day split works best as three full-body sessions (a, b and c), not a 3-day push/pull/legs. | 85 | P0 |
| 29 | `/blog/best-workout-split/` | `/programs/push-pull-legs/` | Program | push/pull/legs | 20 | full-body works for 2–3 days, upper/lower for 4, and push/pull/legs for 5–6. | 85 | P0 |
| 30 | `/blog/5-day-split-guide/` | `/programs/push-pull-legs/` | Program | push/pull/legs | 8 | a 5-day split trains five days a week, usually by combining upper/lower with push/pull/legs so each muscle is hit twice. | 85 | P0 |
| 31 | `/blog/ppl-vs-upper-lower/` | `/programs/push-pull-legs/` | Program | push/pull/legs | 12 | upper/lower splits training into upper-body and lower-body days; push/pull/legs (ppl) splits it into pushing, pulling and leg days. | 85 | P0 |
| 32 | `/blog/workout-programs/` | `/programs/push-pull-legs/` | Program | push/pull/legs | 11 | cs) credential and have written training programs for thousands of lifters inside nishaana — from first-week beginners to intermediates trying to pick | 85 | P0 |
| 33 | `/blog/how-many-days-to-train/` | `/programs/push-pull-legs/` | Program | push/pull/legs | 11 | beginners do best on 2-3 full-body days; intermediates chasing size fit well at 4 days on an upper/lower split; advanced bodybuilders often run 5-6 da | 85 | P0 |
| 34 | `/blog/4-day-split-guide/` | `/programs/upper-lower/` | Program | upper/lower split | 8 | the most effective setup is an upper/lower split run twice — two upper days and two lower days. | 85 | P0 |
| 35 | `/blog/mind-muscle-connection/` | `/glossary/progressive-overload/` | Concept | progressive overload | 5 | this is a modest multiplier layered on top of the real drivers of growth — weekly volume , effort, and progressive overload . | 83 | P0 |
| 36 | `/exercises/crunch/` | `/glossary/progressive-overload/` | Concept | progressive overload | 5 | ng high volume with poor form to 'burn fat' — focus on a controlled, moderate number of quality reps — spot-reducing fat with ab exercises isn't suppo | 83 | P0 |
| 37 | `/compare/nishaana-vs-caliber/` | `/glossary/tdee/` | Concept | tdee | 5 | it keeps the free tier uncapped, ships free 1rm , tdee and macro calculators, and gives every training day a 0–100 score. | 83 | P0 |
| 38 | `/compare/nishaana-vs-liftosaur/` | `/glossary/tdee/` | Concept | tdee | 5 | the difference is you never learn a scripting language: it keeps the free tier uncapped, ships free 1rm , tdee and macro calculators, and gives every  | 83 | P0 |
| 39 | `/compare/nishaana-vs-trainerize/` | `/glossary/tdee/` | Concept | tdee | 5 | it keeps the free tier uncapped, ships free 1rm , tdee and macro calculators, and gives every training day a 0–100 score. | 83 | P0 |
| 40 | `/compare/nishaana-vs-gravl/` | `/glossary/tdee/` | Concept | tdee | 5 | it keeps the free tier uncapped, ships free 1rm , tdee and macro calculators, and gives every training day a 0–100 score. | 83 | P0 |
| 41 | `/blog/how-to-build-your-own-program/` | `/glossary/deload/` | Concept | deload | 6 | then plan warm-ups: two to three ramp-up sets before heavy lifts, and a lighter deload week every four to eight weeks to clear fatigue. | 82 | P0 |
| 42 | `/blog/workout-programs/` | `/glossary/deload/` | Concept | deload | 6 | pick a split, assign 10–20 weekly sets per muscle, choose one or two compounds plus one or two isolations each, set rep ranges to your goal, add a pro | 82 | P0 |
| 43 | `/blog/how-to-increase-your-deadlift/` | `/glossary/deload/` | Concept | deload | 8 | wave the intensity up over a three-to-four-week block and finish with a deload so the strength you built shows up on the bar. | 82 | P0 |
| 44 | `/blog/recovery/` | `/glossary/doms/` | Concept | doms | 6 | doms & muscle soreness delayed-onset muscle soreness (doms) is the ache that shows up 12–24 hours after a hard or unfamiliar session and peaks around  | 82 | P0 |
| 45 | `/blog/supplements/` | `/glossary/muscle-protein-synthesis/` | Concept | muscle protein synthesis | 6 | the omega-3 fatty acids epa and dha have well-supported benefits for heart health and inflammation, and a review of omega-3 and skeletal muscle found  | 82 | P0 |
| 46 | `/blog/best-protein-sources/` | `/glossary/muscle-protein-synthesis/` | Concept | muscle protein synthesis | 7 | [7] second, leucine , the amino acid that flips on muscle protein synthesis. | 82 | P0 |
| 47 | `/blog/bcaa-worth-it/` | `/glossary/muscle-protein-synthesis/` | Concept | muscle protein synthesis | 9 | they deliver only three of the nine essential amino acids your body needs to build muscle, so they cannot fully drive muscle protein synthesis on thei | 82 | P0 |
| 48 | `/compare/nishaana-vs-liftosaur/` | `/programs/gzclp/` | Program | gzclp | 7 | er: liftosaur is a scriptable, open-source workout tracker built for coders — you express any progressive overload logic in its own scripting language | 82 | P0 |
| 49 | `/blog/running/` | `/glossary/deload/` | Concept | deload | 5 | sharp or lingering joint pain means deload the running, not push through it. | 80 | P0 |
| 50 | `/blog/rest-days-explained/` | `/glossary/muscle-protein-synthesis/` | Concept | muscle protein synthesis | 5 | your body responds by raising muscle protein synthesis so it can repair those fibres slightly bigger and stronger. | 80 | P0 |