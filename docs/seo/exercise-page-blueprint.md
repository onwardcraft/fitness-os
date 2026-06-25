# Exercise Page — Gold-Standard Blueprint & Build Spec

> **To generate a new exercise page, use the `/exercise-page <exercise>` skill** (`~/.claude/skills/exercise-page/`). It researches the exercise, finds a real demo video + high-authority sources, and writes the data record for you.
> **Canonical data contract:** `~/.claude/skills/exercise-page/references/entry-template.jsonc` + the live `barbell-bench-press` record in `apps/web/src/data/exercises-content.json`.
> **Renderer (don't edit per-exercise):** `apps/web/src/pages/exercises/[exercise].astro`.


_Prepared 2026-06-24 · Reverse-engineered from the pages currently ranking for "barbell bench press", "how to bench press", "lat pulldown", "romanian deadlift" (StrengthLog, Hevy, Muscle & Strength, JEFIT, Healthline, BarBend)._

## Why this exists
The old `[exercise].astro` template generated **~426-word Mad-Libs pages** from a 7-field record — all 269 were near-duplicates (~50% shared vocabulary) and could not rank against 2,000–4,000-word competitor pages. This spec defines the gold-standard page, the data each exercise needs, and how to scale it across all 269 → 1,924 planned exercise pages.

**Status:** Template upgraded ✅ · Reference page live (`barbell-bench-press`, 426 → 1,631 words) ✅ · 268 pages awaiting enriched data.

---

## The competitive edge (what we ship that rivals don't)
| Lever | Us | StrengthLog | Hevy | M&S | JEFIT |
|---|:--:|:--:|:--:|:--:|:--:|
| Embedded 1RM calculator | ✅ | ✅ | — | — | — |
| Strength-standards table | ✅ | ✅ | — | — | — |
| Sets/reps-by-goal table | ✅ | partial | partial | — | — |
| HowTo + FAQPage + Exercise + VideoObject + Article schema | ✅ **all 5** | 0 | 2 | 0 | 0 |
| Named author **+** expert reviewer **+** visible date | ✅ | — | author only | — | — |
| Numbered study citations | ✅ | ✅ | ✅ | — | — |
| In-product "log this" CTA on every page | ✅ | — | — | — | — |

The schema stack + embedded tools + full E-E-A-T trifecta is the combination **no single competitor has**. That is the rich-result and AI-citability moat.

---

## Section order (the winning sequence)
Render in this order. **Bold = table-stakes** (every ranking page has it); others are differentiators.

1. **Answer-first summary** (1–2 sentences, ≤55 words) — wins featured snippet + AI Overview.
2. Byline: author + credentials · expert reviewer · "Updated [date]".
3. **Spec/facts block** — primary muscle, secondary, equipment, mechanics, force type, level.
4. Intro paragraph (context, why it matters).
5. **Muscles worked** — Primary / Secondary / Stabilizers lists + narrative note. (Add anatomy diagram when art is available.)
6. **How to do it** — 5–6 numbered imperative steps.
7. Form tips — labeled cues (grip, elbows, bar path, leg drive…).
8. Breathing & tempo.
9. **Common mistakes** — mistake + fix.
10. Sets & reps by goal — table (strength / hypertrophy / endurance) + programming note.
11. Benefits + "who should do it".
12. **Variations** — cards linking to variation pages.
13. "[Exercise] vs …" comparisons.
14. **Alternatives** — cards with reasons.
15. Embedded **1RM calculator** (Epley) + % table.
16. **Strength standards** table (level × male/female).
17. References (numbered, link to PubMed/journals).
18. **FAQ** — 5–6 Q&A (drives FAQPage schema + People-Also-Ask).
19. Product CTA ("log this in Fitness OS").

**Word target:** 2,200–3,000 for marquee compound lifts; 1,600–2,200 for accessory/isolation. (Reference page is at 1,631 — push the intro, form tips, and comparisons to clear 2,200 for the top ~30 lifts.)

---

## Title / heading formulas
- **Title tag:** `[Exercise]: Muscles Worked, How To & Form | Fitness OS` (≤60 chars; covers most secondary keywords).
- **H1:** the exercise name (or "How to [Exercise]" for how-to intent).
- **H2 pattern (use literally — these are secondary keywords):** `[X] muscles worked`, `How to do the [X]`, `[X] form tips`, `Common [X] mistakes`, `[X] sets and reps`, `Benefits of the [X]`, `[X] variations`, `[X] alternatives`, `[X] strength standards`, `[X] FAQ`.

---

## AIO / GEO formatting rules
- Open every page with a **self-contained definition sentence** (works as an extractable answer for ChatGPT/Perplexity/Gemini/AI Overviews).
- Muscles as **bulleted Primary/Secondary** lists (Google AIO pulls "primarily works X; also works Y, Z").
- Steps as **short numbered imperatives** ("Lie on the bench…", "Lower to mid-chest…").
- FAQ answers = **40–55 words, direct, no "as mentioned above"** so passages are independently citable.
- Tables for sets/reps and strength standards (structured, snippet-friendly).

---

## E-E-A-T checklist (per page)
- [ ] Named author + credentials (CSCS / NASM-CPT / etc.)
- [ ] Named expert reviewer + credentials (DPT / PhD)
- [ ] Visible "Updated [Month DD, YYYY]" date
- [ ] 3–9 numbered citations to real studies (PubMed/JSCR/ACSM) — **must be verified, never fabricated**
- [ ] 30–50 contextual internal links (muscle hub, variations, alternatives, programs, calculators)

---

## Schema stack (shipped by the template)
`BreadcrumbList` (4-level: Home › Exercises › [Muscle group] › [Exercise]) · `HowTo` · `FAQPage` · `ExercisePlan` · `Article` (author + reviewedBy + datePublished/Modified + citation) · `VideoObject` (when a demo video is set). All emitted from one `ld` array in `[exercise].astro`.

---

## Data schema — `src/data/exercises-content.json`
Keyed by exercise `slug`; merged in the template (`content[entry.slug]`). **Every field is optional** — pages with no record fall back to the generated thin version, so enrichment is fully incremental.

```jsonc
{
  "<slug>": {
    "aliases": ["…"], "h1": "…", "titleTag": "…(≤60)", "metaDescription": "…(≤158)",
    "answer": "1–2 sentence answer-first summary",
    "forceType": "Push (bilateral)", "mechanics": "Compound",
    "primaryMuscles": ["…"], "secondaryMuscles": ["…"], "stabilizers": ["…"],
    "intro": "context paragraph", "musclesNote": "narrative under the muscle lists",
    "steps": ["imperative step", "…"],
    "formCues": [{ "label": "Elbow angle", "text": "…" }],
    "breathingTempo": "…",
    "commonMistakes": [{ "mistake": "…", "fix": "…" }],
    "setsReps": [{ "goal": "Strength", "sets": "3–5", "reps": "3–6", "rest": "2–3 min", "intensity": "85%+" }],
    "programmingNote": "…",
    "benefits": ["…"], "whoShouldDoIt": "…",
    "variations": [{ "name": "…", "slug": "…", "note": "…" }],
    "comparisons": [{ "title": "X vs Y", "text": "…" }],
    "alternatives": [{ "name": "…", "slug": "…", "reason": "…" }],
    "oneRepMax": true,
    "strengthStandards": { "note": "…", "rows": [{ "level": "Intermediate", "male": "1.0× bw", "female": "0.75× bw" }] },
    "faq": [{ "q": "…", "a": "40–55 words" }],
    "author": { "name": "…", "credentials": "…", "url": "/about" },
    "reviewer": { "name": "…", "credentials": "DPT, CSCS", "url": "/about" },
    "datePublished": "2026-06-01", "dateModified": "2026-06-24",
    "video": { "url": "…", "thumbnail": "…", "duration": "PT2M40S" },
    "citations": [{ "id": 1, "title": "…", "source": "JSCR 2019", "url": "https://pubmed…" }],
    "relatedPrograms": [{ "name": "…", "url": "/programs/…" }]
  }
}
```

---

## How to scale (269 → 1,924)
1. **Prioritize by search volume:** enrich the top ~50 lifts first (bench, squat, deadlift, OHP, row, pull-up, lat pulldown, RDL, curl, etc.) — they hold the majority of exercise search demand.
2. **Generate enriched records in batches** (LLM-authored against this schema), each fact-checked — especially muscles, cues, and citations (citations must be real).
3. **Add demonstration media** (one GIF/video per exercise) to unlock `VideoObject` rich results and reduce bounce.
4. **Source real strength-standards data** (per-exercise, by bodyweight/age) rather than the approximate multipliers used on the reference page.
5. **Backfill the long tail** with shorter (1,600-word) records — still 4× the old output.

## Open follow-ups
- Anatomy diagram art (primary highlighted / secondary shaded) — currently text-only muscle lists.
- Real author/reviewer identities + bio pages (the reference uses placeholders — replace before publishing).
- Verify the 3 placeholder citations on `barbell-bench-press` before going live.
