# Fitness OS — Website Architecture & Content Ecosystem
### The complete, spreadsheet-driven SEO + content execution plan (3–5 year build)

> **What this is:** the full information architecture, programmatic-SEO engine, content clusters, directories and prioritization roadmap for turning Fitness OS into the largest web-first fitness operating system *and* content ecosystem. It is generated as **spreadsheet-ready CSVs** (open in Sheets/Excel) plus this strategy doc.
>
> **Prepared:** 2026-06-23 · **Method:** competitor teardown (30+ platforms) + a seed-list/combinatorial generation engine. Search-volume bands are SERP-triangulated **[est.]** — validate the top ~50 terms in Ahrefs/Semrush before spending.

---

## 0. The strategic thesis (why this wins)

**Fitness OS is a web app. Every competitor that matters is app-only.** That single fact is the wedge: Strong, Fitbod, Caliber, Alpha Progression and friends keep their exercises, programs, calculators and loggers *behind the app wall* — they cannot rank a single interactive tool or database page. Their websites are 3-page download funnels (`/`, `/features`, `/pricing`) and they buy traffic.

We do the opposite: **the product *is* the content.** The actual 1RM calculator, the actual program builder, the actual exercise logger, the actual strength-standards engine — each one a page that *ranks in Google and converts in the browser*. That is product-led SEO the incumbents structurally cannot copy without rebuilding as web-first.

Three durable moats:
1. **Interactive-tool-as-content** — calculators/generators/builders rank AND convert (app-only rivals ceded this to calculator.net).
2. **Programmatic depth with real utility** — exercises, programs, glossary, comparisons, directories — every page carries a working tool or real data, not thin text.
3. **Community-/UGC-driven SEO + viral loops** — slugged, indexed routines, logs, leaderboards and shareable PR cards (the inventory Hevy/JEFIT keep gated).

**The model is not "Hevy with a blog." It's a combination of Hims + Muscle & Strength + Bodybuilding.com + TDEE Calculator + Boostcamp + Hevy** — where the app is only *one* part of the business (the conversion layer), and the web is a self-sustaining acquisition engine.

---

## 0.5 The 7-pillar model & the "Hims" content structure

Everything in the master sheet rolls up into **7 content pillars** (+ 3 supporting databases). Copy what Hims does structurally — landing pages → educational content → tools → conversion funnel — and point all of it at one CTA: **free signup**.

| # | Pillar | Purpose | Primary URLs | Seeded pages |
|---|---|---|---|---|
| 1 | **Product** | Convert visitors → users | `/features`, `/pricing`, `/workout-tracker`, `/nutrition-tracker`, `/coach-dashboard`, `/teams`, `/api` | 32 |
| 2 | **Workout Programs** | Largest traffic source | `/programs/[program](-[n]-day\|-[goal])` | 292 |
| 3 | **Exercise Database** | 1,000+ programmatic pages | `/exercises/[slug]/[type]` | 1,924 |
| 4 | **Tools & Calculators** | Biggest SEO opportunity (rank + convert) | `/tools/[calc]` | 53 |
| 5 | **Fitness Blog** | Topical authority (clusters, not random) | `/blog/[cluster]/[article]` | 163 |
| 6 | **Glossary** | Where everyone leaves money on the table | `/glossary/[term]` | 562 |
| 7 | **Influencer Database** | Linkable content **+** outreach CRM | `/influencers/[niche]/[geo]` | 200 (dir) |
| + | **Gym / Coach / Supplement** databases | Traffic + partnerships + affiliate | `/gyms`, `/coaches`, `/supplements` | incl. above + 19 |

**The conversion path (the app is the conversion layer):**

```
Programs ─┐
Calculators ─┤
Exercises ─┼──► Blog & Glossary (context) ──► Free signup ──► App ──► Pro / Coaching
Directories ─┘        ▲
                       └─ every programmatic page ends in a contextual "save this · track this · auto-apply" CTA
```

---

## 1. The deliverable package (files in `docs/seo/`)

| File | What it is |
|---|---|
| `fitness-os-master-sitemap.csv` | **Every page**, all categories, 19 columns. The master spreadsheet. (~3,300 rows) |
| `out/01-architecture.csv` | Core product, conversion, company & trust pages |
| `out/02-programs.csv` | Workout program database (base × day-split × goal/audience) |
| `out/03-exercises.csv` | Exercise database (269 exercises × 7 page-types + hubs) |
| `out/04-tools.csv` | Calculators & generators |
| `out/05-comparisons.csv` | vs / alternative / best-of pages |
| `out/06-blog.csv` | Blog topical map (pillars + clusters) |
| `out/07-glossary.csv` | 549 definition pages + domain hubs |
| `out/08-directories.csv` | Influencer / gym / coach directories |
| `out/09-community.csv` | Challenges, leaderboards, UGC |
| `data/exercises.json`, `data/glossary.json` | Source seed datasets (269 exercises, 549 terms) |
| `data/competitor-teardown.md` | Full 30-platform architecture & SEO teardown + 18 gaps |
| `generate-sitemap.mjs` | The engine — edit seed lists & re-run `node docs/seo/generate-sitemap.mjs` to regenerate |
| `_summary.json` | Live counts + traffic model |

**The 19-column schema:** Page Category · Parent Category · Subcategory · Page Name · URL Slug · Search Intent · Target Audience · Funnel Stage · Priority · Difficulty · Estimated Search Volume · Revenue Potential · Internal Links · Related Pages · Content Type · Programmatic SEO Potential · AI Overview Potential · Conversion Goal · Build Phase.

---

## 2. Competitor gaps → our page types (the opportunity map)

From the 30-platform teardown (`data/competitor-teardown.md`), the exploitable gaps and the page type we attack each with:

| # | Gap (what they're missing) | Our weapon |
|---|---|---|
| 1 | App-only rivals can't rank interactive tools | `/tools/*` calculators & generators (47+) |
| 2 | No credible comparison hub (3rd-party blogs own it) | `/compare/*` — vs, alternatives, best-of (84) |
| 3 | Thin/ID-based routine URLs (`/routine/JwyqyMUsu2o`) | Slugged `/programs/*` with metadata + clustering (292) |
| 4 | No coach/gym/influencer directories (top link magnet unused) | `/influencers /gyms /coaches` directories (200 → 5k+) |
| 5 | Weak/absent glossary (strong AI-Overview demand) | `/glossary/*` schema definitions (549) |
| 6 | Gated, un-indexed community UGC | `/community/*` slugged logs, leaderboards (15 → ∞) |
| 7 | Apps ceded calculators to calculator.net | TDEE/macro/1RM/plate **on the logging app** |
| 8 | Exercise pages are static video+text | Exercise pages with the **logger embedded** (1.9k) |
| 9 | Orphaned UGC, poor internal linking | Hub-and-spoke linking architecture (§6) |
| 10 | No AI-Overview/GEO optimization | Definition-first + schema + FAQ + tables everywhere |
| 12 | Marketing sites are download funnels | A 3,300→25,000-page organic surface |
| 13 | No program-builder *as landing pages* | `/programs/*` + `/program-generator` per goal/split/level |
| 17 | Branded "best/alternative" demand unclaimed | "Best workout tracker", "[X] alternative" (we rank #1, honestly) |

---

## 3. Complete site architecture (URL tree)

```
/                                   Home
/features                           Product pillar hub
  /workout-tracker                  ← core money pages (the 9 product pillars)
  /progressive-overload
  /nutrition-tracker
  /habit-tracker
  /recovery-tracker  /sleep-tracker
  /analytics
  /coaching
  /community
  /web-app  /ios-app  /android-app  /apple-watch-app
  /coach-dashboard  /teams  /api          B2B / future surfaces
  /integrations/[service]
/pricing
/import  /import-from-[app]         Switcher money pages (highest intent)

/tools                              Calculator & generator hub
  /tools/[calculator]               TDEE, macro, 1RM, plate, strength-standards, generators…

/programs                           Program hub
  /programs/[program]               PPL, 5x5, 5/3/1, nSuns, Upper/Lower…
  /programs/[program]-[n]-day       day-split variants
  /programs/[program]-[goal]        for-beginners / women / fat-loss / home / dumbbells…
  /programs/category/[type]         beginner / powerlifting / bodybuilding / home…
  /program-generator                interactive builder (landing + tool)

/exercises                          Exercise library hub
  /exercises/[exercise]             main guide (logger embedded)
  /exercises/[exercise]/how-to | muscles-worked | alternatives | variations | mistakes | benefits
  /exercises/muscle/[group]         chest / back / legs…
  /exercises/equipment/[type]       dumbbell / barbell / machine / bodyweight…
  /exercises/best-[group]-exercises listicles

/glossary                           Definition hub (AI-Overview engine)
  /glossary/[term]                  549 terms
  /glossary/category/[domain]       training / nutrition / powerlifting…

/blog                               Topical authority
  /blog/[cluster]                   19 pillars
  /blog/[article]                   cluster + supporting articles

/compare                            Comparison hub (BoFu)
  /compare/fitness-os-vs-[competitor]
  /compare/[a]-vs-[b]
  /compare/[competitor]-alternative
  /compare/best-[category]-apps

/directory                          Link-magnet directories
  /influencers/[niche]/[geo]  /influencers/top-fitness-[platform]
  /gyms/[city]/[type]
  /coaches/[niche]

/supplements                        Supplement buyer-guides (affiliate + links)
  /supplements/[supplement]          best creatine / whey / pre-workout brands…

/community                          UGC + retention + viral
  /community/challenges/[challenge]
  /community/leaderboards/[lift]
  /community/strength-rankings  /transformations  /success-stories  /logs  /squads

/about /careers /contact /security /privacy /terms
```

---

## 4. The programmatic SEO engine (page-type catalog)

Every row in the master CSV is produced by one of these templates. Counts = current seeded build → **mature ceiling**.

| Page type | URL template | Variables | Now | Mature ceiling |
|---|---|---|---|---|
| Exercise — main | `/exercises/[slug]` | exercise | 269 | 800–1,500 |
| Exercise — 6 sub-pages | `/exercises/[slug]/[type]` | exercise × {how-to, muscles-worked, alternatives, variations, mistakes, benefits} | 1,614 | 5,000–9,000 |
| Muscle / equipment hubs | `/exercises/muscle\|equipment/[x]` | 15 groups + 10 equip + 15 listicles | 40 | 60 |
| Program — base | `/programs/[slug]` | program | 23 | 40–120 |
| Program — day-split | `/programs/[slug]-[n]-day` | program × days | 70 | 200 |
| Program — goal/audience | `/programs/[slug]-[mod]` | program × {beginner, women, fat-loss, home, dumbbells, …} | 191 | 600–1,000 |
| Calculators & generators | `/tools/[slug]` | tool | 47 | 60–80 |
| Glossary | `/glossary/[slug]` | term | 549 | 1,500–2,500 |
| Compare — vs / alt / best | `/compare/*` | competitors × patterns | 84 | 150–300 |
| Blog | `/blog/[slug]` | cluster + articles | 163 | 800–1,500 |
| Influencer directory | `/influencers/[niche]/[geo]` | 9 niches × geos × platforms | 68 | 1,000–3,000 |
| Gym directory | `/gyms/[city]/[type]` | cities × 6 types | 121 | 3,000–8,000 |
| Coach directory | `/coaches/[niche]` | niches (× cities later) | 10 | 500–2,000 |
| Community / UGC | `/community/*` | challenges, lifts, user logs | 15 | unbounded (UGC) |
| Supplement brands | `/supplements/[slug]` | supplement buyer-guides | 19 | 60–150 |

**Current seeded total: ~3,347 pages. Mature ceiling: 8,000–25,000 indexable pages → ~800K–1.5M organic visits/mo** (Hevy / Muscle & Strength scale), *contingent on every page carrying real per-page utility* — the working tool, real data, video, schema — not thin text. The engine (`generate-sitemap.mjs`) regenerates the full set when you expand the seed JSON.

### 4.5 Page templates — what each programmatic page MUST contain

These are the on-page module specs the content/eng team builds once and fills programmatically.

**Program page** (`/programs/[slug]`): Overview · Benefits · Weekly schedule (table) · Progression model · Exercise list (links to exercise DB) · **PDF download** · **Spreadsheet** · **"Open in Fitness OS" template / app-import button** · FAQ · `HowTo` + `FAQPage` schema · related programs.

**Exercise page** (`/exercises/[slug]`): Instructions · Form guide · Common mistakes · Muscles worked (diagram) · Alternatives · Progressions · **Video** · **Embedded set-logger** (the web-first move) · FAQ · `HowTo`/`VideoObject`/`FAQPage` schema · links to muscle hub, equipment hub, programs using it.

**Calculator page** (`/tools/[slug]`): the **working tool, no gate** · instant result · formula/methodology explainer · "save your result → signup" CTA · 3 related calculators · FAQ · `FAQPage`/`SoftwareApplication` schema.

**Comparison page** (`/compare/*`): honest feature table · "when to pick each" · migration CTA → `/import-from-[app]` · FAQ schema.

**Glossary page** (`/glossary/[slug]`): one-sentence **definition first** (AI-Overview bait) · expanded explanation · worked example · related terms · the exercise/program that demonstrates it · `DefinedTerm`/`FAQPage` schema.

**Directory page**: structured, sortable table (Name/Platform/Followers/Niche/Contact or City/Rating/Hours) · internal links by geo & niche · "claim/submit" UGC hook · the influencer sheet doubles as the **outreach CRM** (Collaboration Status column).

---

## 5. Funnel, intent & conversion model

| Layer | Page types | Funnel | Primary conversion goal |
|---|---|---|---|
| **Acquisition (ToFu)** | exercises, glossary, programs, blog, calculators, directories | ToFu | free tool use → email/signup |
| **Activation (MoFu)** | feature pillars, web-app, coaching, community | MoFu | free signup |
| **Decision (BoFu)** | pricing, compare/vs/alternatives, import-from-[app] | BoFu | signup / upgrade to Pro |

**Conversion mechanic for programmatic pages:** instant answer (no gate) → contextual CTA ("save this · auto-apply to your next workout · track this exercise") → free signup. Expected tool→signup **2–5%** (calculators), **5–10%** (program generator), and exercise/program pages convert via the embedded logger.

---

## 6. Internal linking architecture (hub-and-spoke)

Crawl equity is wasted everywhere in this niche (gap #9). Rules, enforced in templates:

- **Every exercise page** links → its muscle hub, its equipment hub, 3–6 alternatives, the relevant programs that use it, and the workout-tracker product page.
- **Every program page** links → its component exercises, its day-split/goal variants, the program-generator tool, and 2 related programs.
- **Every calculator** links → 3 sibling calculators, the relevant product pillar (macro calc → nutrition-tracker), and a "save your result → signup" CTA.
- **Every glossary term** links → 2–3 related terms, the exercise/program that demonstrates it, and a relevant blog pillar.
- **Pillars** link down to all cluster articles; clusters link up to the pillar and sideways to 2 siblings + 1 tool.
- **Compare pages** link → `/pricing`, `/features`, and the matching `/import-from-[app]`.
- **Directories** interlink by geo and niche (city ↔ neighboring city, niche ↔ niche).

The master CSV ships **Internal Links** and **Related Pages** columns pre-populated with these targets.

---

## 7. Blog topical map (19 clusters)

Pillars (each with 6–12 cluster/supporting articles in `out/06-blog.csv`): **Muscle Building · Fat Loss · Nutrition · Supplements · Recovery · Sleep · Workout Programs · Exercise Guides · Gym Equipment · Home Gym · Powerlifting · Bodybuilding · Calisthenics · Running · Hybrid Training · Fitness Technology · Fitness Apps · Wearables · Health Optimization.** Each pillar links down to its cluster and across to the matching tool/program/exercise hub (e.g. *Nutrition* pillar → macro-calculator → nutrition-tracker).

---

## 8. Directory strategy (link magnets + partnerships)

The single most under-used pattern in the niche (gap #4). Three engines, each a scalable directory **and** a business-development surface:

- **Influencers** — `Top [niche] Influencers in [geo]` + platform listicles. Doubles as the influencer-outreach pipeline (the GTM plan's affiliate engine): every listed creator is a warm lead.
- **Gyms** — `Best [type] Gyms in [city]`. Local link magnet; future "claim your gym" UGC + partnership.
- **Coaches** — `Best [niche] Coaches`. Feeds the coaching product and a future coach marketplace.

Build these in Phase 3–4 once domain authority can rank them; they compound links and partnerships.

---

## 9. Prioritization roadmap (Build Phases 1–5)

Phase is set per-row in the CSV. Filter the master sheet by **Build Phase** to get each wave's work list.

| Phase | Theme | What ships | Pages (seeded) | Traffic target [est.] |
|---|---|---|---|---|
| **1** | Foundation + money pages | Core product pillars, pricing, import-from-[app], `/tools` flagship calculators (TDEE/macro/1RM/plate/program-generator), top program pages (PPL/5x5/UL/full-body), Fitness OS vs Hevy/Strong/Fitbod, blog pillars, SSR + schema architecture | **~183** | 0 → 3–8k/mo |
| **2** | Programmatic depth | Full exercise DB (main + form + muscles-worked + alternatives), high-demand glossary, program day-split/goal variants, remaining calculators, best-of/alternative compare pages, top blog clusters | **~1,677** | 8k → 80–150k/mo |
| **3** | Scale + clusters | Remaining exercise sub-pages, full glossary, X-vs-Y comparisons, deep blog clusters, coach directory, community leaderboards/strength-rankings | **~1,264** | 150k → 400k/mo |
| **4** | Directories + long tail | Influencer (niche×geo) + gym (city) directories, niche program/audience long-tail, localized variants | **~95** (seed; scales to 1000s) | 400k → 700k/mo |
| **5** | Saturation + UGC | City×type gym matrix, UGC routine/log pages at scale, contest head terms, AI-Overview/Perplexity optimization, digital PR | **~100** (seed; UGC unbounded) | 700k → 1–1.5M/mo |

Prioritization weights (per the brief): Traffic Potential × Revenue Potential × Ease of Production × Conversion Potential × Business Value. The CSV's **Priority (P0–P3)** encodes this — P0 = highest-ROI quadrant (money pages + flagship tools), shipped first regardless of phase.

---

## 9.1 Founder priority order (mapped to the build phases)

The CSV's **Priority** + **Build Phase** columns encode this. Ship in this order:

- **Phase 1 — immediately:** Homepage · Features · Pricing · Workout Tracker · **1RM, Plate, Protein, TDEE, Macro** calculators · **Push Pull Legs** + **5/3/1** programs · blog pillars · `Fitness OS vs Hevy/Strong/Fitbod`. *(CSV: Priority = P0)*
- **Phase 2:** full Exercise Database · Glossary · Comparison/alternative pages · Influencer Database.
- **Phase 3:** Coach Directory · Gym Directory · Supplement-brand guides · marketplace / premium programs · Teams & Coach Dashboard.

---

## 10. Totals at a glance

- **Seeded pages now:** ~3,347 across 14 categories (Exercises 1,924 · Glossary 562 · Programs 292 · Directories 200 · Blog 163 · Compare 84 · Tools 53 · Product 18 · Supplements 19 · Community 15 · Conversion/Company/Trust 16).
- **Programmatic pages:** ~3,108 (93%) · **High AI-Overview pages:** ~1,739.
- **Mature ceiling:** 8,000–25,000 pages → **~800K–1.5M organic visits/mo.**
- **Cost-of-acquisition moat:** an organic surface this large structurally outflanks the app-only incumbents who must pay for installs.

> **To extend:** add to the seed lists / JSON in `docs/seo/data/` and re-run `node docs/seo/generate-sitemap.mjs`. The spreadsheet, per-category files and summary regenerate. A content team can execute Phases 1→5 from the CSVs for 3–5 years without further planning. — Fitness OS
