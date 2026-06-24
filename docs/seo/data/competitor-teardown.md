# Competitor Website-Architecture & SEO Teardown — Fitness / Workout-Tracking Space

> Purpose: map how incumbents structure their sites and pull organic traffic, then identify exploitable gaps for **Fitness OS** — a web-first workout platform. Inline citations only where confidently verified (URL patterns confirmed via live search, June 2026).

---

## Per-group teardown

### Group 1 — Workout-tracking apps (Hevy, Strong, Fitbod, Boostcamp, Caliber, JEFIT, Alpha Progression, Liftosaur, StrongLifts, TrainHeroic, Trainerize, Gravl)

- **Site structure & URL patterns**
  - **Hevy** — primarily an app that grew a *shareable web layer*: `hevy.com/routine/[shortID]`, `hevy.com/program/[uuid]`, `hevy.com/folder/[id]`, `hevy.com/user/[username]`, plus `/pricing`. User-generated routines are public URLs (confirmed live). Weak topical taxonomy — IDs not slugs.
  - **Boostcamp** — the *most SEO-mature* of the app group: `boostcamp.app/programs` (11,000+ programs hub), `/program-creator` + `/custom-program` (web tool), `/intermediates`, `/free-workout-app`, `/features`, `/download`. Descriptive slugs, named-program landing pages (nSuns, PHUL, PHAT, Candito).
  - **JEFIT** — legacy programmatic footprint: `jefit.com/exercises`, `jefit.com/routines`, and the older `jefit.com/exercises/bodypart.php?id=[n]&exercise=[Muscle]` (querystring DB — dated but indexed). Has a `/wp/` WordPress blog for exercise tips.
  - **Liftosaur** — web-app-first with public program editor URLs: `liftosaur.com/planner`, `/p/[id]`, `/n/[id]`, `/doc`, `/blog/posts/[slug]`. Scriptable programs (Liftoscript) but thin on indexable taxonomy.
  - **StrongLifts** — content + tool hybrid: `stronglifts.com/spreadsheet/`, `/spreadsheet/stronglifts-5x5/`, `/spreadsheet/stronglifts-5x5-ultra/`, plus deep guide articles (`/5x5/`, `/squat/`). Email-gated spreadsheets are the conversion lever.
  - **Strong, Fitbod, Caliber, Alpha Progression** — *app-store-first, marketing-site-thin*. Typically `/`, `/features`, `/pricing`, `/blog/[slug]`, `/exercises` (Alpha has ~620 exercise entries but mostly in-app, not indexable). Strong leans almost entirely on App Store discovery, near-zero programmatic web.
  - **TrainHeroic / Trainerize / Gravl** — B2B/coach SaaS: `/marketplace` or `/programs/[coach-program]` (TrainHeroic marketplace is its main SEO asset), `/features`, `/pricing`, `/[use-case]` landing pages (e.g. `/personal-trainer-software`). Trainerize ranks on "personal trainer software" commercial terms, not exercise content.
- **Primary SEO play** — Boostcamp & StrongLifts: *named-program landing pages + free tools*. Most others: brand + app-store + light blog; they treat the web as a download funnel, not an organic channel.
- **Content clusters** — named programs (5/3/1, PPL, nSuns, PHUL/PHAT, GZCL), beginner routines, exercise how-tos. Boostcamp/JEFIT have real clusters; Strong/Fitbod/Caliber barely cluster.
- **Programmatic SEO footprint** — JEFIT (exercise DB by bodypart), Boostcamp (program directory). **Most app competitors have essentially zero programmatic pages** — their exercise & program data lives behind the app wall.
- **Tool/calculator pages** — StrongLifts (5x5 spreadsheet/starting-weight), Boostcamp (`/program-creator` web builder). Rest: almost none indexed.
- **Comparison pages** — virtually none self-published; "Hevy vs Strong" SERPs are owned by third-party blogs, not the apps themselves. **Massive open lane.**
- **Directory pages** — Hevy (user/routine pages) and TrainHeroic (coach marketplace) are the only real directories; not optimized as link magnets.
- **Community pages** — Hevy social feed (gated), JEFIT community routines, Liftosaur shared programs. UGC exists but is **not exposed as crawlable, internally-linked SEO surface**.
- **Conversion funnel** — content/tool → email or app-store install → freemium app → Pro subscription. Web is a thin top-of-funnel; the logger itself is never on the indexable page.

### Group 2 — Fitness content/media (Muscle & Strength, Bodybuilding.com, T-Nation, BarBend, Breaking Muscle, Men's Health, Legion Athletics)

- **Site structure & URL patterns**
  - **Muscle & Strength** — textbook editorial IA: `muscleandstrength.com/exercises` (video DB, filter by muscle/equipment), `/workout-routines` ("1000+ free plans"), `/workouts/[goal]` (e.g. `/workouts/muscle-building`), `/articles/[slug]`, `/diet-plans`, `/store`. Clean folder taxonomy.
  - **Bodybuilding.com** — legacy authority: `/exercises/[slug]`, `/exercises/muscle/[group]`, `/workout-plans`, `/content/[article]`, plus `bodybuilding.com/store` (commerce). Huge but aging domain.
  - **BarBend** — review/news engine: `/[review-slug]`, `/best-[category]` (best protein powder, best rowing machine), `/exercise-guides/[movement]`, `/[news]`. Strong on affiliate "best-of" + exercise guides.
  - **T-Nation / Breaking Muscle** — article-cluster blogs: `/training/[slug]`, `/workouts/[slug]`, forum (T-Nation). Authority-by-author.
  - **Men's Health** — publisher scale: `/fitness/[a-number]/[slug]/`, huge editorial cadence, news + service journalism.
  - **Legion Athletics** — e-commerce + content moat: `legionathletics.com/[guide-slug]` (e.g. `/stronglifts-5x5/`), `/products/[sku]`, `/collections/[cat]`. Long-form "ultimate guide" articles that funnel to supplement SKUs.
- **Primary SEO play** — *editorial topical authority at scale* + (for BarBend/Legion/BBcom) **affiliate/commerce intent capture** on "best X" and supplement queries.
- **Content clusters** — exercise guides, program write-ups, nutrition, supplements, gear reviews, "how to [lift]". Deep, mature, heavily interlinked.
- **Programmatic SEO footprint** — M&S exercise DB + routine DB are semi-programmatic (templated muscle/equipment pages). BarBend "best-[category]" is a scaled template. Bodybuilding.com exercise DB is large but stale.
- **Tool/calculator pages** — surprisingly thin for media; M&S and BBcom have a few (BMR/macro), but tools are **not** their core play. Opportunity gap even here.
- **Comparison pages** — BarBend/Legion do product comparisons ("X vs Y supplement/machine"); none do *app* comparisons.
- **Directory pages** — exercise/workout databases function as directories; no coach/gym directories.
- **Community pages** — T-Nation forum (declining), comments. Low SEO leverage today.
- **Conversion funnel** — ads/affiliate (media) or content → SKU (Legion/BBcom). No software product to convert to — they monetize attention/commerce.

### Group 3 — Tool/calculator + education (tdeecalculator.net, calculator.net, Nerd Fitness, Healthline, Verywell Fit)

- **Site structure & URL patterns**
  - **tdeecalculator.net** — single-purpose tool domain: root `/` *is* the calculator; `/bmr`, `/macros`, `/bmi` sub-tools. Ranks #1-class on "TDEE calculator" purely on exact-match tool intent.
  - **calculator.net** — massive tool farm: `calculator.net/[name]-calculator.html` (e.g. `/calorie-calculator.html`, `/bmr-calculator.html`, `/body-fat-calculator.html`). One indexable interactive tool per URL — the canonical programmatic-tool playbook.
  - **Nerd Fitness** — guide-led: `nerdfitness.com/blog/[slug]`, "ultimate guides" (`/how-to-do-a-pull-up/`), `/coaching`. Personality + beginner-empathy positioning.
  - **Healthline** — health publisher giant: `healthline.com/health/[topic]`, `/nutrition/[slug]`, medically-reviewed, schema-rich, owns AI Overviews for health queries.
  - **Verywell Fit** — `verywellfit.com/[topic]-[id]`, calculators + exercise how-tos + nutrition, expert-reviewed.
- **Primary SEO play** — **interactive-tool-as-landing-page** (calculator.net, tdeecalculator) and **E-E-A-T medical authority** (Healthline, Verywell). These prove tools and authority pages out-rank app marketing sites.
- **Content clusters** — calculators (calorie/macro/BMR/BMI/1RM/body-fat), nutrition, condition/topic explainers, exercise how-tos.
- **Programmatic SEO footprint** — calculator.net is *the* benchmark: hundreds of templated tool URLs. Healthline/Verywell scale via templated topic pages.
- **Tool/calculator pages** — their entire moat (Group 3 owns this category).
- **Comparison pages** — Healthline/Verywell do "X vs Y" explainers; tool sites don't.
- **Directory pages** — minimal.
- **Community pages** — none meaningful (Nerd Fitness has a paid community, not SEO).
- **Conversion funnel** — tool/article → ad revenue or affiliate; Nerd Fitness → coaching upsell. No logging product to retain users in.

### Group 4 — Consumer-health/coaching (Hims, Noom, Future, Levels, WHOOP)

- **Site structure & URL patterns**
  - **Hims** — telehealth commerce: `hims.com/[condition]` (`/hair-loss`, `/ed`), `/blog/[slug]`, quiz funnel `/start`. Condition-landing-page programmatic.
  - **Noom** — `noom.com/[topic]`, heavy blog (`/blog/[slug]`) + quiz-gated funnel; weight-loss psychology content.
  - **Future** — coaching app: `future.co/`, `/[use-case]`, blog; thin programmatic, paid-acquisition-led.
  - **Levels** — content-marketing standout: `levels.com` / `levelshealth.com/blog/[slug]` — deep metabolic-health long-form (huge organic via the blog), `/how-it-works`.
  - **WHOOP** — `whoop.com/[locale]/[product|the-data|membership]`, `/thelocker/[slug]` (blog), strong brand + wearable content.
- **Primary SEO play** — **quiz/assessment funnel + content marketing**; Levels in particular shows content-led organic at scale. Commerce/subscription intent, not exercise data.
- **Content clusters** — condition/symptom (Hims), weight-loss psychology (Noom), metabolic health (Levels), recovery/sleep/HRV (WHOOP).
- **Programmatic SEO footprint** — Hims condition pages; otherwise blog-driven, low template count.
- **Tool/calculator pages** — mostly replaced by *quizzes* (lead-gen assessments) rather than open calculators.
- **Comparison pages** — "Noom vs Weight Watchers", "WHOOP vs Oura" — some self-published, mostly third-party.
- **Directory pages** — none.
- **Community pages** — WHOOP community/teams (gated); not SEO surface.
- **Conversion funnel** — content/ad → **quiz** → personalized plan → subscription. Best-in-class funnels; weakest exercise-content overlap with Fitness OS.

---

## What ranks & why

Page types that actually pull organic traffic in this niche, with rough traffic logic:

1. **Exercise database pages** (`/exercises/[slug]`, `/exercises/muscle/[group]`) — enormous long-tail of "how to do [exercise]" + "[muscle] exercises". Evergreen, high-volume, easy to template. Owned by M&S, Bodybuilding.com, JEFIT, MuscleWiki, ExRx. **The single biggest programmatic surface.**
2. **Named-program pages** (`/programs/[name]`, `/[program]-spreadsheet`) — "5/3/1", "PPL", "nSuns", "StrongLifts 5x5", "GZCLP" are persistent branded-generic searches with buying-adjacent intent (people want to *start* a program). Owned by Boostcamp, Lift Vault, StrongLifts, Legion.
3. **Calculators** (`/[type]-calculator`) — TDEE, calorie, macro, BMR, BMI, 1RM, body-fat, plate/warm-up. Exact-match commercial-adjacent intent, near-100% tool intent, high CTR, AI-Overview-resistant (users need to *interact*). Owned by calculator.net, tdeecalculator.net.
4. **"Best [category]" / review pages** — best lifting app, best protein, best home gym. High affiliate value. Owned by BarBend, media sites — **not the apps**.
5. **Comparison pages** ("X vs Y") — app-vs-app, supplement-vs-supplement, wearable-vs-wearable. High commercial intent, low supply from the products themselves.
6. **Glossary / definition pages** ("what is progressive overload", "RPE", "1RM", "hypertrophy") — feed AI Overviews and featured snippets; cheap to template; almost nobody does these well in fitness.
7. **Ultimate guides** (Nerd Fitness, Legion, StrongLifts) — long-tail how-to authority that interlinks down to tools/programs.
8. **Condition/quiz landing pages** (Hims/Noom) — high-intent funnel pages; relevant pattern even if topic differs.

**Traffic logic:** the durable, defensible organic volume sits in *templated, intent-matched pages where the page itself delivers the value* — exercise DB, calculators, program pages, glossary. Apps that hide all of this behind a login forfeit it.

---

## Gap analysis — what they're MISSING or doing poorly

1. **App-only competitors can't rank interactive tools.** Strong, Fitbod, Caliber, Alpha Progression keep exercises/programs/loggers behind the app wall — zero indexable tool or DB pages. A web-first app can rank the *actual working tool*.
2. **No real comparison hub.** "Hevy vs Strong vs Fitbod" SERPs are owned by third-party blogs. Not one tracking app publishes a credible, maintained comparison center. Open lane for `/compare/[a]-vs-[b]`.
3. **Thin / ID-based program & routine URLs.** Hevy and Liftosaur expose routines as opaque IDs (`/routine/JwyqyMUsu2o`) with no slug, no metadata, no topical clustering — almost un-rankable despite huge UGC volume.
4. **No coach / gym / influencer directories.** Nobody in the space runs a crawlable, internally-linked directory of coaches, gyms, or program creators — the highest-yield link-magnet pattern is unused (TrainHeroic marketplace is the closest, and it's un-optimized).
5. **Weak / absent glossary.** Fitness terminology (progressive overload, RPE, RIR, AMRAP, periodization, mesocycle) has strong AI-Overview and snippet demand and is barely covered by structured definition pages anywhere in this set.
6. **Community-generated content isn't exposed for SEO.** Millions of user routines/logs exist (Hevy, JEFIT, Liftosaur) but are gated or ID-only — no slugged, indexed, internally-linked UGC surface. Massive dormant programmatic inventory.
7. **Calculators are abandoned by the apps.** The proven highest-intent tool category (TDEE/macro/1RM/plate) is ceded entirely to calculator.net and single-purpose domains. A logging app is the *most natural* home for a 1RM/plate/volume calculator yet none rank for it.
8. **No exercise pages with an embedded logger.** Exercise DB pages everywhere are static video + text. Nobody embeds the actual set-logger on the exercise page — the obvious web-first product-led-SEO move.
9. **Poor internal linking / orphaned UGC.** Routine and exercise pages rarely interlink (program → its exercises → muscle hub → related programs). Crawl equity is wasted.
10. **No AI-Overview / GEO optimization.** Few competitors structure answers (definition-first, schema, FAQ, tables) for AI Overviews / ChatGPT / Perplexity citation. Fitness queries are increasingly answered by AI; the niche is under-optimized for it.
11. **Stale programmatic data.** JEFIT (`bodypart.php?id=`) and Bodybuilding.com run on aging, querystring-based, low-CWV templates ripe to leapfrog with modern SSR + schema.
12. **Marketing sites are download funnels, not content assets.** Strong/Fitbod/Caliber/Future treat the web as `/`+`/pricing`+`/features` — they spend on paid acquisition because they have no organic surface. Structurally outflankable on cost-of-acquisition.
13. **No program-builder as a landing page.** Boostcamp's `/program-creator` proves demand for a web builder, but it's one page. Nobody templatizes builder *landing pages* per goal/split/level (`/build/ppl`, `/build/upper-lower`).
14. **No schema-rich exercise/HowTo/FAQ markup at scale.** Exercise pages rarely ship `HowTo`/`VideoObject`/`FAQPage` JSON-LD — leaving rich results and AI citations on the table.
15. **Spreadsheet/email-gating leaks intent.** StrongLifts gates spreadsheets behind email; users who want an *interactive* tracker bounce. A free, instant, web-native tracker captures that abandoned intent.
16. **No localized / unit-variant programmatic depth.** Almost no kg/lb, locale, or equipment-variant page expansion (e.g. "dumbbell-only PPL", "home PPL") despite obvious long-tail.
17. **Comparison + alternative pages for *their own* category missing.** No incumbent owns "best free workout tracker", "Hevy alternative", "Strong alternative" — branded-competitor demand sits unclaimed by any product.
18. **Recovery/analytics content under-served by trackers.** WHOOP owns recovery content; tracking apps that hold the *training* data publish almost nothing on volume/progression analytics as content.

---

## Recommended differentiated architecture moves (Fitness OS)

1. **Exercise pages with the logger embedded.** `/exercises/[slug]` = video + HowTo schema + muscle/equipment metadata **+ a live, no-login set-logger widget**. The page itself is the product. This is the core product-led-SEO wedge no app-only competitor can copy.
2. **Calculators as first-class indexable tools.** `/tools/[calc]` for `1rm`, `plate`, `tdee`, `macro`, `volume`, `wilks`, `warmup`. Each is a standalone interactive page (calculator.net playbook) that deep-links into sign-up to "save your numbers".
3. **Program-builder as templated landing pages.** `/build/[split]` (`/build/ppl`, `/build/upper-lower`, `/build/full-body`) — each a goal-specific builder landing page, not one generic `/builder`. Beats Boostcamp's single `/program-creator`.
4. **Named-program pages with real slugs + structured data.** `/programs/[slug]` (`/programs/stronglifts-5x5`, `/programs/nsuns`, `/programs/ppl`) with overview, schedule table, "start this program" CTA → in-app. Capture branded-generic program demand.
5. **Slugged, indexable, interlinked UGC routines.** `/routines/[slug]-[id]` with title, muscle tags, equipment, difficulty — and dense internal links (routine → its exercises → muscle hub → similar routines). Turn dormant user content into a programmatic moat (with quality/spam gating + canonical control).
6. **A real comparison hub.** `/compare/[a]-vs-[b]` for app-vs-app and `[competitor]-alternative` pages. Own "best free workout tracker", "Hevy alternative", "Strong vs Fitbod" — currently unclaimed by any product.
7. **Directories as link magnets.** `/coaches/[slug]`, `/gyms/[city]/[slug]`, `/creators/[slug]` — crawlable, internally-linked directories that attract links and let coaches/creators self-promote (and self-link). Highest-leverage off-page asset in the niche.
8. **Glossary built for AI Overviews.** `/glossary/[term]` — definition-first paragraph + FAQ + schema for every training term (RPE, RIR, progressive overload, mesocycle, AMRAP). Cheap, snippet/AI-citation magnet, internal-link anchor for the whole site.
9. **Muscle & equipment hub pages.** `/exercises/muscle/[group]` and `/exercises/equipment/[type]` as taxonomy hubs that interlink down to exercise pages and up to programs — the crawl-equity backbone.
10. **GEO/AI-Overview optimization across all templates.** Ship `HowTo`, `VideoObject`, `FAQPage`, `SoftwareApplication` JSON-LD; lead with extractable answers + tables; keep CWV/SSR fast. Win citations in ChatGPT/Perplexity/AI Overviews while incumbents run stale templates.
11. **Variant expansion for long-tail.** Equipment/location variants (`/programs/home-ppl`, `/exercises/dumbbell-[muscle]`) and kg/lb unit variants — controlled, non-thin expansion of the program/exercise surface.
12. **One funnel, value-first.** Indexable tool/exercise/program page → use it free in-browser (no wall) → "save/track this" account creation → freemium → Pro. Keep the interactive value *on the indexed page* so organic intent never bounces to a download wall (the structural mistake of Strong/Fitbod/Caliber).

---

*Sources (URL patterns verified live, June 2026): hevy.com, boostcamp.app/programs, jefit.com/exercises, liftosaur.com/planner, stronglifts.com/spreadsheet, muscleandstrength.com/exercises + /workout-routines, calculator.net, legionathletics.com. Strategic/architecture analysis is the author's synthesis.*
