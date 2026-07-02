# SEO · AIO · GEO · Schema · Internal-Linking Playbook (shared skill context)

> The technical companion to `nishaana-brand-and-strategy.md`. Every Nishaana
> page-building skill reads BOTH first. Strategy: **the product *is* the content** —
> every page carries real utility and is optimized for classic SERPs **and** generative
> engines (Google AI Overviews, ChatGPT, Perplexity, Gemini, Bing Copilot).

---

## 1. Keyword targeting (per page)

- Each page owns **one primary keyword** (the head term — usually the CSV `Page Name`) + a small set of close variants / long-tails.
- **Placement (non-negotiable):** primary kw in `<title>` (first), `<h1>`, the **first 100 words**, ≥1 `<h2>`, the meta description, the URL slug (already set), and ≥1 image alt.
- **Pull the real "People also ask" / autocomplete questions** during research → they become the FAQ (verbatim-ish). PAA is the single best AIO + long-tail lever.
- Write to the row's `Target Audience` persona in coach voice with real numbers. Never keyword-stuff.
- Validate `Estimated Search Volume` bands in Ahrefs/Semrush before betting big — they're SERP-triangulated estimates.

## 2. On-page technical SEO essentials

- `<title>` ≤60 chars, primary kw first, ` | Nishaana` suffix only if room.
- `meta description` ≤155 chars: keyword + concrete benefit + a CTA verb.
- **Canonical, OG, Twitter:** `apps/web/src/layouts/Layout.astro` emits these from `title`/`description` + the route — pass page-specific props, don't duplicate tags.
- Exactly one `<h1>`; logical `h2/h3` outline; descriptive, kw-bearing subheads; semantic landmarks (`<main> <nav> <section> <footer>`).
- Every image: descriptive alt; `loading="lazy"` + width/height below the fold (no CLS).
- Fast: Astro `inlineStylesheets:'auto'` is on; keep JS light and vanilla; no layout shift; SSG output (static HTML — already SSR-friendly for crawlers/AI).
- **URL/slug:** kebab-case, no stop-words; matches the CSV `URL Slug`. Map digits first (`5/3/1` → `531`).
- **Internal-link hygiene:** descriptive anchor text (the target's keyword); never orphan a page; only link routes that exist (or intended-future routes — say so).
- **AI crawler access** (site-level, flag if broken): allow `GPTBot`, `ClaudeBot`, `PerplexityBot`, `Google-Extended`, `CCBot`, `Bingbot` in `robots.txt`; keep an XML sitemap + (ideally) `llms.txt`.

## 3. AIO / GEO optimization (the differentiator)

Generative engines extract and cite **self-contained, structured, factual passages.** For
any page with CSV `AI Overview Potential` = Medium/High (≈1,739 of our pages):

- **Answer block first** — a **40–60-word** direct answer to the page's core question right after the `<h1>`, self-contained (no "as mentioned above", no "this exercise/it" — restate the subject noun). This is what gets lifted into an AI Overview.
- **Definition-first** for glossary/concept pages: a ≤55-word sentence-1 definition.
- **Extractable structure:** short paragraphs, bullet lists, comparison **tables**, numbered steps. Tables and lists are cited disproportionately.
- **FAQ block:** 3–6 real PAA questions, each answered in 2–4 self-contained sentences (40–55 words), wrapped in `FAQPage` schema.
- **Cite-worthy specifics:** real numbers, formulas, methodology, dates, named sources (E-E-A-T). Generative engines prefer concrete, sourced claims.
- **Entity clarity:** name **Nishaana** + the topic explicitly; consistent terminology; wire the Organization/Person entities in schema.
- **E-E-A-T:** show experience (real numbers/examples), expertise (correct terminology, nuance), authority (named sources/citations), trust (pros AND cons, honest limits, "Updated [date]", author/reviewer block).

## 4. JSON-LD schema — emit per type

Inject with `<script type="application/ld+json" set:html={JSON.stringify(obj)} />`.
Layout already emits a site-level `SoftwareApplication`/`Organization`; add the
**page-specific** graph below. **Always include `BreadcrumbList`.** Use absolute
`https://nishaana.com` URLs in all schema.

**BreadcrumbList (every page):**
```js
{ '@context':'https://schema.org','@type':'BreadcrumbList', itemListElement:[
  {'@type':'ListItem',position:1,name:'Home',item:'https://nishaana.com/'},
  {'@type':'ListItem',position:2,name:'Tools',item:'https://nishaana.com/tools'},
  {'@type':'ListItem',position:3,name:'1RM Calculator',item:'https://nishaana.com/tools/1rm-calculator'},
]}
```
**FAQPage (any page with a FAQ):**
```js
{ '@context':'https://schema.org','@type':'FAQPage', mainEntity: faqs.map(f=>(
  {'@type':'Question',name:f.q,acceptedAnswer:{'@type':'Answer',text:f.a}})) }
```
**Per content type (add to Breadcrumb + FAQ):**
| Content type | Primary schema | Notes |
|---|---|---|
| Calculator / tool | `SoftwareApplication` (`applicationCategory:'HealthApplication'`, `offers` price 0) | + `HowTo` if it's a stepwise tool |
| Exercise | `HowTo` (steps = instructions) + `VideoObject` (if video) + `ExercisePlan` | |
| Program | `HowTo` (the weekly plan) + optional `ExercisePlan` | |
| Glossary | `DefinedTerm` (`inDefinedTermSet` → the glossary) | |
| Comparison / best-of / directory / supplement guide | `ItemList` | items = compared apps / listed gyms/creators/coaches/brands |
| Blog | `Article` / `BlogPosting` (headline, datePublished, dateModified, author, image) | + `Speakable` for voice |
| Directory (gyms) | `ItemList` (+ `LocalBusiness`/`ExerciseGym` per item where address/rating are real) | never fabricate ratings/addresses |
| Author/reviewer | `Person` + `Organization` (Nishaana) | wire E-E-A-T entities |

Keep required props present; validate mentally against schema.org.

## 5. Internal linking (hub-and-spoke — enforce in every page)

Crawl equity is wasted across this niche. The CSV ships `Internal Links` + `Related
Pages` columns pre-populated (parse on `;`) — **render them** with descriptive anchors,
plus contextual in-body links and a "Related" module. Rules:

- **Exercise** → its muscle hub, equipment hub, 3–6 alternatives, programs using it, `/workout-tracker`.
- **Program** → its component exercises, its day-split/goal variants, `/program-generator`, 2 related programs.
- **Calculator** → 3 sibling calculators, the relevant product pillar (macro→`/nutrition-tracker`, 1RM→`/workout-tracker`), "save result → signup".
- **Glossary** → 2–3 related terms, the exercise/program that demonstrates it, a relevant blog pillar.
- **Pillar** → all its cluster articles; **cluster** → up to pillar + sideways to 2 siblings + 1 tool.
- **Compare** → `/pricing`, `/features`, the matching `/import-from-[app]`.
- **Directory** → interlink by geo & niche (city↔neighbor city, niche↔niche).
- **Supplement** → its glossary term, the relevant calculator, the nutrition pillar.

## 6. Conversion is part of SEO here

Ranking without converting is wasted. Every page ends in its CSV `Conversion Goal` CTA,
mechanic always: **instant answer / utility (no gate) → contextual CTA ("save this ·
auto-apply to your next workout · track this") → free signup** (currently `/waitlist`;
`const APP = '/waitlist';`). The literal goals in the sheet:
- exercises → *Add to workout → signup*
- programs → *Use program → signup*
- calculators → *Free tool → signup* ("save your result")
- glossary/blog → *Email capture / signup*
- compare → *Signup* (BoFu, high intent) via the import page
- directories → *Partnership lead / email* (+ "claim/submit" UGC hook)
- supplements → *Affiliate / email capture*

## 7. Research protocol (deep, honest)

When a skill runs research for a page:
- Read 2–3 **ranking** competitor pages for the head term; extract their H2 structure, what they cover well, and **what they miss** (your gap to exploit) — beat them with more utility, real data, schema, and honesty.
- Pull the real **PAA** + related searches + Reddit/forum questions → FAQ + subheads.
- For factual pages, cross-check 2–3 authoritative sources (NIH/PMC, NSCA, ACSM, Cleveland Clinic, Mayo, Harvard Health, Barbell Medicine, ExRx). **Verify every URL resolves** (`curl -sI`, expect 200/3xx). **Never invent a study, stat, rating, or URL.**
- Prefer the most authoritative source on conflict; stay conservative; flag approximations.

## 8. Build & verify (for skills that write Astro pages/records)

- Write to the slug→path derived from the CSV `URL Slug` (hubs → `index.astro`; dynamic buckets → a data record the `[param].astro` template renders).
- Wrap in `<Layout title=… description=…>` → `<Nav />` → `<main>…</main>` → `<Footer />`.
- Emit JSON-LD; render FAQ (accordion + schema); render internal-links/related module; end in the CTA band.
- **Build must pass:** `cd apps/web && npm run build` (or `npm run build -w @fitness-os/web`) with zero errors. Validate any JSON data file: `node -e "JSON.parse(require('fs').readFileSync('<file>','utf8'))"`.
- Preview: dev server `cd apps/web && npm run dev` → return `http://localhost:4321<slug>`.
