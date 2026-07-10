# Nishaana web design audit — July 2026

Full-site audit against the `frontend-design` and `ui-ux-pro-max` skills, plus the user-supplied "$10K website checklist" (8 traits that separate a $10K site from a $200 one). Scope: `apps/web` (the Astro marketing/content site, nishaana.com), live production build, ~206 page files across 10 templates (home, exercises, programs, tools/calculators, compare, glossary, gyms, blog, influencers, community).

Method: read the design-system CSS and every shared layout/component; sampled one representative page per template type at the code level (two dedicated research passes); captured and visually reviewed desktop + mobile screenshots of 9 representative pages (with several rounds of re-capture after discovering and correcting for a scroll-reveal capture artifact — see Appendix); ran contrast math on the actual token values; checked live HTML for meta/perf/a11y signals.

**Bottom line:** the *design language* is genuinely good — a real point of view (dark "athletic editorial" theme, rationed orange accent, authentic UI mockups, real photography, honest comparison tables), not a template. The gap to "$10K" is concentrated in three places: **(1)** a few concrete, fixable bugs (one is a real usability bug, verified), **(2)** typography that's safer than the codebase's own stated ambition, and **(3)** a content-depth cliff on two of the ten templates that undermines the "not a template" promise at the page level even though the shell is well-designed.

---

## Scorecard against the $10K checklist

| # | Trait | Verdict |
|---|---|---|
| 1 | Point of view, not a template | **Strong shell, weak at the edges** — see §1 |
| 2 | Typography that does work | **Underpowered** — see §2 |
| 3 | Restrained color system | **Pass** — see §3 |
| 4 | Hierarchy that breathes | **Pass, with one overlong page** — see §4 |
| 5 | Imagery with intent | **Pass** — see §5 |
| 6 | Motion that whispers | **Pass** (after verifying a false alarm — see Appendix) |
| 7 | Mobile designed, not shrunk | **Pass, except one real bug** — see §6 |
| 8 | Invisible expensive stuff (perf/a11y/semantic/meta) | **Mixed** — see §7 |

---

## 1. Point of view, not a template

**What's working:** the homepage genuinely commits. Dark near-black (`#0B0A0C`, never pure black), a single rationed orange accent, hairline borders, a film-grain overlay, oversized auto-numbered section kickers, magazine-style "spread" statement breaks ("Motivation fades. *Systems* don't."). The product mockups (score ring, workout log cards, macro rings, AI coach chat) look like real UI, not stock dashboard screenshots. The comparison table vs. Hevy/Strong/Fitbod is specific and dated ("as of June 2026"), not vague marketing.

**Where it breaks down — content depth, not shell design:**

- **`src/data/exercises-content.json`: only 19 of 269 exercises (7%) have hand-authored content.** The other 250 render a Mad-Libs fallback (`"Set up at the ${equipment} with a stable, braced position..."`) — no muscle diagrams, no video, no calculators, no citations. `docs/seo/exercise-content-tracker.md` already tracks this gap internally. **This is the single highest-leverage fix**: the exercise template itself (`src/pages/exercises/[exercise].astro`) is excellent when populated (working 1RM/calorie calculators, scroll-spy TOC, real citations) — 93% of exercise URLs just aren't populated yet.
- **`src/pages/glossary/[term].astro`: ~544 of 549 terms are auto-generated** from one templated paragraph (`"${term} is a key concept in ${domain}. ${shortDef}..."`), reused verbatim in structure across every term. There's already a richer `/glossary-page` skill that produces gold-standard records — this dynamic route is the un-upgraded fallback path.
- **`src/pages/programs/[program].astro`** has zero client-side interactivity and FAQ copy built from string templates (`"${name} is a ${level}..."`). It's the weakest of the flagship templates — reads as a data sheet next to the exercise/blog/compare templates.
- **`src/pages/influencers/fitness/india.astro`** (and siblings): an 8-row table of rounded follower counts and one generic paragraph per FAQ, no bios or per-creator verification links.

**Where it's genuinely excellent** (worth knowing so you don't "fix" what isn't broken): `blog/how-to-build-muscle.astro` (12 real peer-reviewed citations, specific numbers), `compare/nishaana-vs-alpha-progression.astro` (honest "where the rival is better" section, dated claims), `gyms/new-york.astro` (14 real named gyms, sourced prices/ratings, 14 numbered citations), `tools/1rm-calculator.astro` (real dual-formula computation with edge-case guards).

**Nav hides the site's actual scale.** `src/components/Nav.astro` has a flat 6-link desktop nav (Features/Tools/Programs/Exercises/Compare/Pricing). Glossary only appears in the mobile menu; **Community, Gyms, and Influencers appear in neither desktop nor mobile nav** — only in the footer. A visitor has no way to discover from the primary nav that there are 269 exercises, 23 programs, 549 glossary terms, or city/niche directories. (The footer does list all of these as category headers — it's specifically the header nav that's thin.)

---

## 2. Typography that does work

`src/styles/global.css` opens with a comment describing the intended system:

```
Industrial condensed display (Big Shoulders) + Instrument Serif italic accents
+ warm Hanken Grotesk body.
```

The actual tokens three lines later:

```css
--fd:"Instrument Sans",system-ui,-apple-system,sans-serif;  /* display / headlines / stats */
--fb:"Inter",system-ui,-apple-system,sans-serif;             /* body + UI */
```

**Neither of the fonts named in the design intent is loaded.** The site shipped with Instrument Sans (display) + Inter (body) — and `Layout.astro` only requests those two families from Google Fonts. Inter is explicitly the checklist's example of a font that reads as templated ("neither of them Inter or Roboto"), and it's the body face on every page. This isn't a broken build — Instrument Sans + Inter is a coherent, legible, perfectly professional pairing — it's just a materially safer choice than the condensed-industrial-display + serif-italic-accent system the codebase itself describes as the goal. The italic accent color trick (`h1 em`, orange italic) is doing real work to add personality, but it's asking one geometric sans to cover for a whole missing display face.

**Fix:** either update the comment to match reality (if Instrument Sans + Inter is the final decision), or actually wire up a condensed display face for headlines — Barlow Condensed, or the originally-named Big Shoulders — to get the "chosen, not defaulted" headline feel the brief calls for. Given how much of the homepage is big stat/headline type, this is a high-leverage, low-effort change (swap two `@import` families and two CSS variables).

---

## 3. Restrained color system — pass

Verified against `global.css`: five core tokens (`bg`, `card`, `txt`, `sub`, `accent`) plus a light-theme override set for content sections, and five secondary "data" accents (blue/violet/amber/rose/teal) explicitly scoped to "product UI only." Never pure black (`#0B0A0C`), which avoids the OLED-smear/harshness problem. The orange accent is genuinely rationed — used for CTAs, kickers, and one italic word per headline, not splashed everywhere. This is textbook restraint.

---

## 4. Hierarchy that breathes — pass, with one caveat

Section rhythm (auto-numbered kickers, generous `.pad{padding:120px 0}`, alternating light/dark theme bands) reads as intentional, not accidental whitespace. One real observation: **the homepage is 21,071px tall on desktop and ~30,700px on mobile — 23 stacked sections.** Individually each section is well-paced; in aggregate it's an unusually long homepage even for a feature-rich product. Not a defect, but worth a deliberate look at whether all 23 sections earn their place above the fold-equivalent, or whether 4-5 of the mid-page feature sections (Workout Tracking → Progressive Overload → Nutrition → Analytics → AI Coach, which are visually similar two-column feature blocks back-to-back) could be consolidated into a tabbed/carousel single section without losing information.

---

## 5. Imagery with intent — pass

Member photos (`public/media/member-*.jpg`) look like real gym candids, not stock — tattoos, real gym backgrounds (tile walls, brick, dumbbell racks), consistent with the "no fake before/afters" copy on the Results section. Product mockups are custom-built UI (score rings, macro cards, chat interface), not screenshots-that-look-like-nothing. No Unsplash-default tells.

---

## 6. Mobile designed, not shrunk

The CSS shows real mobile-specific decisions (grid columns collapse, `.feat.rev` media reordering, reduced padding tiers) rather than a naive reflow. But there's **one confirmed, reproducible bug**:

**The sticky mobile CTA bar has no reserved safe-area padding and permanently overlaps page content.** `Nav.astro`'s `.sticky-cta` is `position:fixed; bottom:16px`, shown on all pages under 520px width — and there is no corresponding `padding-bottom` anywhere in `global.css` or per-page styles to keep content clear of it. Verified with two clean (non-full-page) viewport screenshots of `/tools/1rm-calculator/` on a 390px-wide device:
- At natural page-load scroll position, the bar covers the bottom of the "Reps performed" input and the unit dropdown beneath it.
- After scrolling, it covers the last row of the percentage/training table.

This is site-wide (the CTA renders via the shared `Nav.astro` on every page), so it affects form fields, table rows, and buttons on any mobile page where content happens to end near the viewport bottom — exactly the kind of thing the checklist calls "where 90% of cheap sites collapse." **Fix is small:** add `padding-bottom` (~90px) to `body` or `main` inside the existing `@media(max-width:520px)` block that turns the sticky CTA on.

---

## 7. Invisible expensive stuff

**Performance**
- Google Fonts loaded via a render-blocking `<link rel="stylesheet">` with only `preconnect`, no actual preload of the CSS. Adds a render-blocking round trip on every page. *(Medium)*
- Hero background video (likely LCP element on `/`) has no preload hint in `<head>`. *(Medium)*
- **Zero WebP/AVIF anywhere in the codebase** — every image is `.jpg`/`.png` (27 jpg, 5 png references, 0 modern-format references). *(Medium)*
- ~67% of `<img>` tags lack explicit `width`/`height` (CLS risk) in `FounderStory.astro`, `Reviews.astro`, `BuiltFor.astro`, `Results.astro`. 87% do have `loading="lazy"`, so the lazy-loading discipline itself is good. *(Medium)*
- Raw transfer sizes are fine (homepage 113KB HTML, tool pages 27-45KB) — no bloat at the markup level. *(informational)*

**Accessibility**
- **No skip-to-content link anywhere across 208 pages** — confirmed via full-repo grep. WCAG 2.4.1 (Bypass Blocks) failure; keyboard/screen-reader users must tab through the full nav on every single page. *(High)*
- `--faint` (`#6C665F` on dark, `#8C8378` on light) **fails WCAG AA for body text**: 3.48:1 and 3.49:1 respectively against a 4.5:1 requirement. Used 44× across the codebase at 10-14px sizes (e.g. `Comparison.astro:69`, `WebFirst.astro:142`, `Footer.astro:47`) — none qualify as "large text," so this is a genuine failure, not borderline. `--sub` (the more commonly used secondary-text token) is fine at 7.5-7.8:1. *(High)*
- Landmark hygiene is genuinely strong: `<main>` on all 208 files, proper `role=` usage (tablist/group/alert/table patterns), mobile menu button uses real `aria-expanded` (not a div/onclick anti-pattern). *(Positive — no action)*
- Footer social icons (X/Instagram/TikTok) all link to `href="#"` — dead links. Small, but exactly the kind of placeholder-polish tell the checklist flags. *(Low)*

**Meta/schema — cleaner than expected**
- 205 of 206 page files pass unique, dynamically-built `title`/`description` props to `<Layout>` (only the homepage uses the default, which is correct). Spot-checked exercise, program, tool, and compare templates — all build distinct strings. *(Verified clean, not a problem)*
- `SoftwareApplication` JSON-LD correctly scopes `aggregateRating` to the homepage only, avoiding a schema misrepresentation on inner pages. *(Positive)*
- `robots.txt` and `llms.txt` are already GEO-forward (explicit allow rules for GPTBot, ClaudeBot, PerplexityBot, etc., and a structured `llms.txt` index). *(Positive — ahead of most sites)*

---

## Prioritized fix list

**Critical / do first**
1. Add mobile safe-area `padding-bottom` under the sticky-CTA media query — fixes a real, reproducible overlap bug on every mobile page. (~30 min)
2. Backfill exercise content (19/269 → target the top-trafficked ~50) — biggest gap between shell quality and page quality. Use the existing `/exercise-page` skill.
3. Add a skip-to-content link to `Layout.astro` — one component, fixes an a11y gap on all 208 pages.

**High**
4. Fix `--faint` token contrast (bump to something ≥4.5:1, e.g. lighten to `#8B8378`/dark or `#6B6155`/light) or restrict its use to genuinely large text.
5. Resolve the typography intent mismatch — either wire up a condensed display face (Barlow Condensed or similar) or update the CSS comment to stop promising a system that isn't shipped.
6. Add Glossary/Community/Gyms/Influencers to primary nav (at least a "More" dropdown) so the site's actual scale is discoverable.
7. Backfill glossary content past the 5 hand-built terms, or route the auto-generated ones through the richer `/glossary-page` skill output.

**Medium**
8. Preload the hero video poster/first frame; preload (not just preconnect) the Google Fonts stylesheet.
9. Convert `public/media/*.jpg` to WebP/AVIF with jpg fallback.
10. Add explicit `width`/`height` to the ~5 components with unsized images.
11. Give `programs/[program].astro` real interactivity (even a simple progress/checkbox widget) and authored FAQ copy to match the exercise/blog template bar.

**Low**
12. Point footer social icons at real profiles or remove them.
13. Consider consolidating 2-3 of the visually-similar mid-homepage feature sections.

---

## Appendix: a false alarm worth recording

During screenshot capture, a large blank/white region consistently appeared in every long page's full-page screenshot starting at almost exactly the same pixel offset (~16,800px) regardless of the page's total height or content. Two hypotheses were tested and ruled out before landing on the real cause:

1. *Suspected:* the site's `.reveal` scroll-triggered animations (`opacity:0` until `IntersectionObserver` fires) were leaving content permanently invisible on fast scrolls. Verified false — real mouse-wheel scrolling (Playwright's `mouse.wheel()`, which was confirmed to move `window.scrollY` correctly) rendered all content correctly regardless of scroll speed.
2. *Suspected:* a light-theme text-color bug making text invisible against a light background. Verified false — computed styles showed correct dark text colors; a DOM-inspection script had a synchronous timing bug (`elementFromPoint` called before the browser repainted after `scrollTo`), producing misleading readings.

**Actual cause:** the blank region appeared at the same *absolute* pixel offset (not the same percentage of page height) across pages of very different total lengths — the signature of a Chromium/Playwright full-page-screenshot texture-height ceiling, not a site defect. Confirmed by taking normal (non-full-page) viewport screenshots at the same scroll depth, which rendered the content correctly. No site fix needed; noted here so a future audit doesn't re-chase the same false trail. (One real finding *did* survive this investigation — the sticky-CTA overlap bug in §6 — which was verified the same way, with clean non-full-page screenshots at two scroll positions.)
