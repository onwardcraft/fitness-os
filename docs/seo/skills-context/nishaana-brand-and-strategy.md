# Nishaana — Brand, Product, ICP & Strategy (shared skill context)

> **This is the single source of truth every Nishaana page-building skill reads FIRST.**
> It encodes who we are, what we're building, who we're building it for, and the
> web-first content strategy. Combine it with `seo-aio-geo-schema.md` (the technical
> SEO/AIO/GEO/schema playbook) and the per-type field guide in each skill.
>
> Deeper sources in this repo: `docs/seo/00-website-architecture-and-content-plan.md`
> (full strategy), `docs/seo/fitness-os-master-sitemap.csv` (every page, 19 columns),
> `apps/web/src/styles/global.css` (design tokens). If the repo moved, find it:
> `find ~ -maxdepth 5 -name fitness-os-master-sitemap.csv 2>/dev/null`.

---

## 0. Fast facts (memorize these)

| Thing | Value |
|---|---|
| **Brand name** | **Nishaana** (Hindi/Urdu: *target, aim, the mark you're aiming at*) |
| **Tagline** | **"Hit your Nishaana."** |
| **One-liner** | Your daily training operating system — a browser-first performance OS for lifters. |
| **Marketing site** | `https://nishaana.com` |
| **App / product** | `https://app.nishaana.com` (the conversion layer) |
| **Primary CTA target (current)** | `/waitlist` — the site is **pre-launch**; the live signup CTA is the waitlist. Skills should use `const APP = '/waitlist';` to match the codebase. (When the app opens, this flips to `https://app.nishaana.com`.) |
| **Repo root** | `/Users/ritik/Personal/fitness-os` |
| **Web app** | `apps/web` (Astro static site → Cloudflare Pages) |
| **Content plan** | 7 pillars, ~3,347 seeded pages → 8,000–25,000 mature ceiling |

> ⚠️ **Naming note:** the repo folder and some legacy filenames still say `fitness-os`
> (e.g. `fitness-os-master-sitemap.csv`). The **brand is Nishaana** — never print
> "Fitness OS" in any page, title, copy, or schema. Legacy file *paths* stay as-is.

---

## 1. Positioning — the wedge

**Nishaana is a web app. Every competitor that matters is app-only.** That one fact is
the entire strategy. Strong, Hevy, Fitbod, JEFIT, Caliber, Alpha Progression keep their
exercises, programs, calculators and loggers *behind the app wall* — they structurally
**cannot rank a single interactive tool or database page.** Their websites are 3-page
download funnels (`/`, `/features`, `/pricing`) and they buy installs.

We do the opposite: **the product *is* the content.** The actual 1RM calculator, the
actual program, the actual exercise logger, the actual strength-standards engine — each
is a page that *ranks in Google/AI and converts in the browser*. That is product-led SEO
the incumbents can't copy without rebuilding as web-first.

**Committed positioning: "Browser-first Performance OS."**
- **Outcome:** get stronger automatically — auto-progression + a daily 0–100 readiness/performance score that tells you exactly what to do today.
- **Moat:** web-first — the full app in the browser, desktop **and** phone, no app store, nothing gated.

Every page must answer the visitor's three questions on-screen: **why switch** (the
web-first moat), **who it's for** (the row's Target Audience), **what outcome they get**
(stronger, consistent, hitting PRs — never just "log faster"; speed is not a moat, every
rival claims it).

**The business model is not "Hevy with a blog."** It's **Hims + Muscle & Strength +
Bodybuilding.com + a TDEE-calculator site + Boostcamp + Hevy** — where the app is only
*one* part (the conversion layer) and the web is a self-sustaining acquisition engine.

Three durable moats:
1. **Interactive-tool-as-content** — calculators/generators/builders rank AND convert.
2. **Programmatic depth with real utility** — exercises, programs, glossary, comparisons, directories: every page carries a working tool or real data, never thin text.
3. **Community/UGC + viral loops** — slugged, indexed routines, logs, leaderboards, shareable PR cards.

---

## 2. The product (what app.nishaana.com does)

Nishaana is a training operating system. Core surfaces (each also a marketing pillar page):

- **Workout tracker** — fast set logging in the browser, on desktop or phone.
- **Progressive-overload engine** — auto-progression: tells you the exact weight/reps to hit next based on your history (the core "get stronger automatically" promise).
- **Daily performance score (0–100)** — the signature mechanic; a daily readiness/performance number that drives what you train today.
- **Nutrition tracker** — macros/calories, wired to the calculators (TDEE/macro/protein).
- **Analytics** — volume, tonnage, PRs, muscle balance, strength standards.
- **Habit / recovery / sleep tracking** — adherence and readiness inputs.
- **Coaching + Coach dashboard + Teams** — the B2B / marketplace surface (future).
- **Import** — one-tap migration from **Strong, Hevy, JEFIT, Fitbod, Boostcamp, Google Sheets, Excel/CSV** in ~30 seconds, **history preserved**. This is often the single strongest conversion element — lifters fear losing their PRs; reassure them.
- Platforms: web-app (flagship), iOS, Android, Apple Watch.

Pricing: free signup → **Pro** upgrade → **Coaching**. The app is the conversion layer;
the web is the acquisition engine.

---

## 3. Who we serve (ICPs / audiences)

The master CSV's **Target Audience** column is the persona for each page — always write to
it. The real audience taxonomy on the site:

| Segment | Who they are | What they want from the page |
|---|---|---|
| **Beginners / learners** | New lifters, "what is X" searchers (549 glossary + how-tos) | Plain definitions, correct technique, a first program, reassurance |
| **Lifters / all lifters** | Intermediate gym-goers logging workouts | Progression, better programming, PRs, a faster/smarter tracker |
| **Muscle-group trainers** | "chest / back / legs / glutes… trainers" (exercise DB) | The best exercises for a muscle, form, alternatives, how to program it |
| **Cutters / bulkers** | Body-recomp, diet-phase lifters | Macro/TDEE math, nutrition tracking, protein targets |
| **Switchers** | Users of Strong/Hevy/JEFIT/Fitbod shopping for better | Honest comparison, painless import, what they gain |
| **App shoppers** | "best workout tracker app" researchers (BoFu) | Trustworthy best-of/vs pages, free tools to try now |
| **Powerlifters / bodybuilders / calisthenics / home-gym / women** | Niche program & audience variants | Goal/split/equipment-specific programs and exercises |
| **Gym / coach / influencer seekers + researchers/brands** | Directory + partnership audience | Local gym lists, coach lists, creator lists (also our outreach CRM) |

**Voice to all of them: a great coach.** Direct, encouraging, specific, never hype.

---

## 4. The 7-pillar content model & conversion path

Everything in the master sheet rolls up into 7 pillars (+ 3 supporting databases), all
pointed at one CTA: **free signup** (currently the waitlist).

| # | Pillar | Purpose | URLs | Seeded |
|---|---|---|---|---|
| 1 | **Product** | Convert visitors → users | `/features`, `/pricing`, `/workout-tracker`, `/nutrition-tracker`, `/coach-dashboard`, `/teams` | 32 |
| 2 | **Programs** | Largest traffic source | `/programs/[program](-[n]-day\|-[goal])` | 292 |
| 3 | **Exercise DB** | 1,000s of programmatic pages | `/exercises/[slug]/[type]` | 1,924 |
| 4 | **Tools & Calculators** | Biggest rank-AND-convert moat | `/tools/[calc]` | 53 |
| 5 | **Blog** | Topical authority (clusters) | `/blog/[cluster]/[article]` | 163 |
| 6 | **Glossary** | AI-Overview engine | `/glossary/[term]` | 562 |
| 7 | **Influencer DB** | Link magnet **+** outreach CRM | `/influencers/[niche]/[geo]` | 68 |
| + | **Gym / Coach / Supplement** | Traffic + partnerships + affiliate | `/gyms`, `/coaches`, `/supplements` | 121/10/19 |

**Conversion path (the app is the conversion layer):**
```
Programs ─┐
Calculators ─┤
Exercises ─┼─► Blog & Glossary (context) ─► Free signup ─► App ─► Pro / Coaching
Directories ─┘        ▲
                       └─ every page ends in a contextual "save this · track this · auto-apply" CTA
```

**Funnel & CTA by layer:**
- **ToFu** (exercises, glossary, programs, blog, calculators, directories) → free tool use → email/signup.
- **MoFu** (feature pillars, web-app, coaching, community) → free signup.
- **BoFu** (pricing, `/compare/*`, `/import-from-[app]`) → signup / upgrade to Pro.

**Conversion mechanic for every programmatic page:** instant answer / working utility
(no gate) → contextual CTA ("save this · auto-apply to your next workout · track this")
→ free signup. Expected tool→signup 2–5% (calculators), 5–10% (program generator).

---

## 5. Brand design system (how every page must look)

North star: **"a strength magazine, not a SaaS template."** Full spec lives in
`apps/web/src/styles/global.css` (tokens + global classes). Non-negotiables:

- **Surfaces:** warm near-blacks (`--bg #0B0A0C`, `--card #16141A`) — **never `#000`**. Warm whites for text (`--txt #F3EFEA`, `--sub #A8A29B`; `--faint` = meta only, never body).
- **One rationed accent — Sunset Orange** (`--accent #FF7A3D`). 60-30-10: ~70% surface, ~25% text, **≤5% orange.** *"If a screen looks orange, it's wrong."* Dark ink on orange (`--onAccent`), **never white on orange**.
- **Type:** Instrument Sans (display/numerals) + Inter (body). **Sentence case everywhere** — never Title Case or ALL-CAPS. Signature device: exactly **one** italic-orange `<em>` accent word per heading.
- **Numbers are shown, not described:** `+22.5 kg back squat · 16 weeks`, `1.4M workouts logged`, `41-day streak`, tabular-nums.
- **Components:** reuse global classes (`.wrap .pad .sec-head h2.sec .sec-sub .btn(.pri/.ghost) .feat .bento .tile .photo .reveal`). Hairline borders, not heavy strokes; orange border marks the ONE featured item only; soft/low shadows; glow reserved for the primary CTA.
- **Imagery:** real, moody, desaturated gym photography with a dark scrim; crisp on-brand orange product mockups. Never bright stock, flat illustrations, or emoji in headings.
- **Motion:** physical, purposeful, all gated behind `prefers-reduced-motion` (Layout wires `.reveal` / `[data-count]` globally). Subtle grain overlay is the "crafted not rendered" tell.
- **A11y:** hit targets ≥44px, visible focus, semantic landmarks, alt text, never color-alone.
- **Gotcha:** always put spaces around `+`/`-` inside `calc()`/`clamp()` — `clamp(1.5rem,1.2rem+1.9vw,2.2rem)` is silently dropped; write `clamp(1.5rem, 1.2rem + 1.9vw, 2.2rem)`.

Full design reference: `~/.claude/skills/design-page/references/brand-system.md` and
`component-library.md` (copy-paste Astro/CSS snippets).

---

## 6. Voice & copy rules

Talk like a great coach: **direct, encouraging, never hype.** Say what to do and why,
grounded in real numbers.
- **Always:** sentence case; one idea per line; outcome first, then mechanism; real numbers; second person ("you hit 40 kg × 8 twice — bump to 42.5").
- **Never:** ALL-CAPS or Title Case headlines; more than one accent idea per sentence; clichés ("game-changer", "revolutionary", "unlock", "crush your goals!!!"); emoji in headings; fake urgency; AI filler ("delve", "crucial", "landscape", "foster", "it's worth noting"); fabricated stats/reviews/social proof.
- **Show the number instead of hyping it.**

---

## 7. Hard guardrails (every skill obeys)

1. **Brand = Nishaana.** Never write "Fitness OS" in any user-facing copy, title, meta, or schema.
2. **Never fabricate** studies, statistics, URLs, reviews, ratings, follower counts, or social proof. Real, verified sources only. Flag any placeholder or approximate number.
3. **Real utility, no gate** — calculators compute in-browser, exercise/program pages carry the logger/plan, comparisons are honest (state where a rival is genuinely better). Ranking without honest utility is off-strategy.
4. **One page/record per run.** Don't touch other pages' data or shared templates unless explicitly adding a global new section.
5. **Match the codebase:** design tokens/global classes only; `const APP = '/waitlist';` for the CTA; `Layout` + `Nav` + `Footer` shell; absolute `https://nishaana.com` URLs in schema.
6. **Never `git push`** unless the user explicitly asks — private repo.
