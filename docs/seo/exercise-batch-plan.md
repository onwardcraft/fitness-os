# Exercise Page Gold-Standard Rollout — Batch Plan

Goal: every exercise page on nishaana.com written and designed to the
`barbell-bench-press` gold standard (full sections, real citations, verified
embeddable demo video). Tracked automatically by
`npm run tracker:exercises` → `docs/seo/exercise-content-tracker.md`.

## Status (live — regenerate via tracker, do not hand-edit counts)

| | Count |
|---|---|
| Total exercises | 269 |
| ✅ Gold (done) | 161 |
| ⬜ Thin (remaining) | 108 |
| With verified video | 160 |
| Total prose words | 425,991 |

## How pages get done

Each batch runs through the `exercise-page` skill's BATCH MODE: a Workflow
`pipeline()` where stage 1 is a research+author agent per exercise (real
video oEmbed check, 6-8 verified citations, full field-guide-compliant
record) and stage 2 is an adversarial verify agent (re-checks video,
citation attribution, anatomy, self-containedness). Passing records are
merged into `apps/web/src/data/exercises-content.json` in one batch, then
the site is rebuilt and the tracker regenerated.

## Batch ledger

| Batch | Exercises | Status |
|---|---|---|
| 1 (pilot) | 18 | ✅ merged, built, verified |
| 2 | 30 | ✅ 27/30 merged pre-existing; 3 (ab-wheel-rollout, assault-bike, bench-dip) recovered from journal + re-verified + merged |
| (prior, untracked in this thread) | ~80 | ✅ already gold in working tree (verified quality on spot-check: barbell-back-squat, conventional-deadlift, hammer-curl all meet the bar) |
| 3 | 30 | ✅ merged, built, verified (6 records had a BLOCKING citation fixed pre-merge: front-squat, overhead-cable-extension, dumbbell-romanian-deadlift, glute-cable-kickback, hanging-knee-raise, dumbbell-shrug — dead ACE Fitness links dropped, misattributed PubMed authors corrected) |
| 4 | 30 | ⬜ queued — Biceps/Forearms/Triceps/Quads/Hamstrings pop-3 tier |
| 5 | 30 | ⬜ queued — Glutes/Calves/Core pop-3 tier |
| 6 | 30 | ⬜ queued — Full Body/Cardio pop-3, Biceps/Triceps/Forearms pop-2 tier |
| 7 | 18 | ⬜ queued — remaining pop-2/pop-1 tail |

Batch 3-7 scripts are pre-generated at
`/private/tmp/claude-501/-Users-ritik-Personal-fitness-os/37b9d0b0-f013-46b0-990a-f75981e580df/scratchpad/exercise-batch-{3..7}.workflow.js`,
cross-checked against the live tracker to have zero overlap and zero gaps
with the current thin list (138 covered by batches 3-7, +3 covered by the
batch-2 recovery/reverify).

## Process notes

- Exercise lists are re-derived from a **fresh** tracker run immediately
  before generating each batch script — the working tree has moved past
  this conversation's own history at least once (128 gold found vs. 19
  expected from the prior session summary), so trust the tracker output,
  not memory.
- Merges always re-read `exercises-content.json` right before writing
  (read-merge-write), never assume a cached snapshot is current.
- Failed verify-stage agents (e.g. session rate limit) drop their pipeline
  item to `null`, which orphans an otherwise-successful author result. Full
  authored records are always recoverable from the workflow's
  `journal.jsonl` (`{"type":"result", "result": {"slug", "record", ...}}`
  lines) — check there before assuming lost work needs re-authoring.
