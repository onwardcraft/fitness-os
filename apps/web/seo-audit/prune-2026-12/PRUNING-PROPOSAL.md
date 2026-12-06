# Pruning proposal — nishaana.com (needs owner approval)

Nothing here is applied. Approve per section (or per row) and it ships as its own release.

## Where it stands

- `/glossary/`: 497 dynamic terms (+5 hand-built). **91 indexed** (searchDemand ≥ 4, or kept). 406 are already `noindex, follow` and out of the sitemap (Nov 2026 prune).
- `/exercises/`: 269 pages. **175 written** (indexed). 94 use the fallback template and are already `noindex` + out of sitemap. 2 of those were priority pages and are written in this release.
- Google's 912 'crawled, not indexed' is mostly these noindexed-but-live pages plus their old non-slash twins (now 301).

## A. Merge with 301 (true duplicates — same concept, two URLs)

| Remove | 301 to | Why |
|---|---|---|
| /glossary/slow-twitch-fiber/ | /glossary/type-i-muscle-fiber/ | same concept; keep the stronger/more-searched URL |
| /glossary/fast-twitch-fiber/ | /glossary/type-ii-muscle-fiber/ | same concept; keep the stronger/more-searched URL |
| /glossary/mobility-drill/ | /glossary/mobility-work/ | same concept; keep the stronger/more-searched URL |
| /glossary/l-citrulline/ | /glossary/citrulline/ | same concept; keep the stronger/more-searched URL |
| /glossary/wraps/ | /glossary/wrist-wraps/ | same concept; keep the stronger/more-searched URL |
| /glossary/insertion/ | /glossary/muscle-insertion/ | same concept; keep the stronger/more-searched URL |
| /glossary/for-time/ | /glossary/rounds-for-time/ | same concept; keep the stronger/more-searched URL |
| /glossary/full-range-of-motion/ | /glossary/range-of-motion/ | same concept; keep the stronger/more-searched URL |

Apply = add rule to `public/_redirects`, drop the entry from `glossary.json`, repoint internal links. Check the target's content covers both names first.

## B. Improve, then re-index in batches of ≤25

Rich content exists (≥1,200 words) but demand score is 3. Re-indexing these is the growth lever once the indexed set stops being 'crawled, not indexed'.

| URL | Domain | Demand | Words |
|---|---|---:|---:|
| /glossary/tempo-training/ | Training | 3 | 1284 |
| /glossary/linear-periodization/ | Training | 3 | 1317 |
| /glossary/undulating-periodization/ | Training | 3 | 1233 |
| /glossary/full-range-of-motion/ | Training | 3 | 1361 |
| /glossary/powerlifting-total/ | Powerlifting | 3 | 1335 |
| /glossary/high-bar-squat/ | Powerlifting | 3 | 1240 |
| /glossary/carb-loading/ | Bodybuilding | 3 | 2297 |
| /glossary/vascularity/ | Bodybuilding | 3 | 2344 |
| /glossary/muscle-definition/ | Bodybuilding | 3 | 2563 |
| /glossary/accessory-lift/ | Bodybuilding | 3 | 2554 |
| /glossary/genetics/ | Bodybuilding | 3 | 1282 |
| /glossary/rmr/ | Nutrition | 3 | 2410 |
| /glossary/thermic-effect-of-food/ | Nutrition | 3 | 2498 |
| /glossary/simple-carbohydrates/ | Nutrition | 3 | 2445 |
| /glossary/complex-carbohydrates/ | Nutrition | 3 | 2395 |
| /glossary/glycemic-index/ | Nutrition | 3 | 2532 |
| /glossary/net-carbs/ | Nutrition | 3 | 2444 |
| /glossary/saturated-fat/ | Nutrition | 3 | 2585 |
| /glossary/unsaturated-fat/ | Nutrition | 3 | 2442 |
| /glossary/trans-fat/ | Nutrition | 3 | 2391 |
| /glossary/leucine/ | Nutrition | 3 | 2758 |
| /glossary/complete-protein/ | Nutrition | 3 | 2523 |
| /glossary/anabolic-window/ | Nutrition | 3 | 2495 |
| /glossary/nutrient-timing/ | Nutrition | 3 | 2399 |
| /glossary/omad/ | Nutrition | 3 | 2649 |
| /glossary/cheat-meal/ | Nutrition | 3 | 2529 |
| /glossary/flexible-dieting/ | Nutrition | 3 | 2381 |
| /glossary/whole-foods/ | Nutrition | 3 | 2437 |
| /glossary/processed-foods/ | Nutrition | 3 | 2544 |
| /glossary/ketones/ | Nutrition | 3 | 2427 |
| /glossary/paleo-diet/ | Nutrition | 3 | 2552 |
| /glossary/high-protein-diet/ | Nutrition | 3 | 2555 |
| /glossary/hydration/ | Nutrition | 3 | 2643 |
| /glossary/insulin-sensitivity/ | Nutrition | 3 | 2214 |
| /glossary/satiety/ | Nutrition | 3 | 2458 |
| /glossary/calorie-density/ | Nutrition | 3 | 2775 |
| /glossary/macro-split/ | Nutrition | 3 | 2559 |
| /glossary/lean-mass/ | Nutrition | 3 | 2521 |
| /glossary/glucose/ | Nutrition | 3 | 2426 |
| /glossary/sodium/ | Nutrition | 3 | 2548 |
| /glossary/casein-protein/ | Supplements | 3 | 2393 |
| /glossary/bcaa-supplement/ | Supplements | 3 | 2623 |
| /glossary/eaa-supplement/ | Supplements | 3 | 2653 |
| /glossary/mass-gainer/ | Supplements | 3 | 2583 |
| /glossary/multivitamin/ | Supplements | 3 | 2466 |
| /glossary/zinc/ | Supplements | 3 | 2333 |
| /glossary/electrolyte-supplement/ | Supplements | 3 | 2476 |
| /glossary/melatonin/ | Supplements | 3 | 2634 |
| /glossary/greens-powder/ | Supplements | 3 | 2644 |
| /glossary/nootropics/ | Supplements | 3 | 2320 |
| /glossary/mechanical-tension/ | Exercise Science | 3 | 2777 |
| /glossary/metabolic-stress/ | Exercise Science | 3 | 2475 |
| /glossary/muscle-damage/ | Exercise Science | 3 | 2515 |
| /glossary/muscle-fiber/ | Exercise Science | 3 | 2502 |
| /glossary/type-i-muscle-fiber/ | Exercise Science | 3 | 2315 |
| /glossary/type-ii-muscle-fiber/ | Exercise Science | 3 | 2275 |
| /glossary/fast-twitch-fiber/ | Exercise Science | 3 | 2430 |
| /glossary/motor-unit/ | Exercise Science | 3 | 2573 |
| /glossary/eccentric-contraction/ | Exercise Science | 3 | 2562 |
| /glossary/concentric-contraction/ | Exercise Science | 3 | 2670 |
| /glossary/isometric-contraction/ | Exercise Science | 3 | 2557 |
| /glossary/muscle-memory/ | Exercise Science | 3 | 2565 |
| /glossary/lactate-threshold/ | Exercise Science | 3 | 2508 |
| /glossary/aerobic-capacity/ | Exercise Science | 3 | 2502 |
| /glossary/atp/ | Exercise Science | 3 | 2501 |
| /glossary/epoc/ | Exercise Science | 3 | 2443 |
| /glossary/cortisol/ | Exercise Science | 3 | 2640 |
| /glossary/growth-hormone/ | Exercise Science | 3 | 2569 |
| /glossary/gastrocnemius/ | Anatomy | 3 | 2283 |
| /glossary/pectoralis-major/ | Anatomy | 3 | 2304 |
| /glossary/latissimus-dorsi/ | Anatomy | 3 | 2166 |
| /glossary/trapezius/ | Anatomy | 3 | 2199 |
| /glossary/deltoid/ | Anatomy | 3 | 2365 |
| /glossary/rectus-abdominis/ | Anatomy | 3 | 2241 |
| /glossary/obliques/ | Anatomy | 3 | 2278 |
| /glossary/rotator-cuff/ | Anatomy | 3 | 2346 |
| /glossary/hip-flexors/ | Anatomy | 3 | 2324 |
| /glossary/calves/ | Anatomy | 3 | 2345 |
| /glossary/posterior-chain/ | Anatomy | 3 | 2344 |
| /glossary/tendon/ | Anatomy | 3 | 2313 |
| /glossary/ligament/ | Anatomy | 3 | 2354 |
| /glossary/bar-path/ | Biomechanics | 3 | 2477 |
| /glossary/mobility/ | Biomechanics | 3 | 2358 |
| /glossary/flexibility/ | Biomechanics | 3 | 2306 |
| /glossary/posture/ | Biomechanics | 3 | 2348 |
| /glossary/bracing/ | Biomechanics | 3 | 2430 |
| /glossary/wod/ | CrossFit | 3 | 2342 |
| /glossary/box/ | CrossFit | 3 | 2425 |
| /glossary/metcon/ | CrossFit | 3 | 2422 |
| /glossary/clean-and-jerk/ | CrossFit | 3 | 2768 |
| /glossary/snatch/ | CrossFit | 3 | 2489 |
| /glossary/power-clean/ | CrossFit | 3 | 2622 |
| /glossary/double-under/ | CrossFit | 3 | 2450 |
| /glossary/kipping-pull-up/ | CrossFit | 3 | 2553 |
| /glossary/muscle-up/ | CrossFit | 3 | 2912 |
| /glossary/bar-muscle-up/ | Calisthenics | 3 | 2699 |
| /glossary/l-sit/ | Calisthenics | 3 | 2489 |
| /glossary/one-arm-push-up/ | Calisthenics | 3 | 2404 |
| /glossary/hollow-body-hold/ | Calisthenics | 3 | 2689 |
| /glossary/power/ | Sports Performance | 3 | 2356 |
| /glossary/explosiveness/ | Sports Performance | 3 | 2424 |
| /glossary/agility/ | Sports Performance | 3 | 2490 |
| /glossary/speed/ | Sports Performance | 3 | 2681 |
| /glossary/vertical-jump/ | Sports Performance | 3 | 2734 |
| /glossary/sport-specific-training/ | Sports Performance | 3 | 2301 |
| /glossary/olympic-weightlifting/ | Sports Performance | 3 | 2515 |
| /glossary/sled-push/ | Sports Performance | 3 | 2686 |
| /glossary/static-stretching/ | Recovery | 3 | 2337 |
| /glossary/dynamic-stretching/ | Recovery | 3 | 2525 |
| /glossary/mobility-work/ | Recovery | 3 | 2654 |
| /glossary/massage/ | Recovery | 3 | 2435 |
| /glossary/cold-therapy/ | Recovery | 3 | 2672 |
| /glossary/ice-bath/ | Recovery | 3 | 2599 |
| /glossary/sauna/ | Recovery | 3 | 2639 |
| /glossary/percussion-therapy/ | Recovery | 3 | 2702 |
| /glossary/heart-rate-variability/ | Recovery | 3 | 2521 |
| /glossary/inflammation/ | Recovery | 3 | 2667 |
| /glossary/lunge/ | Training | 3 | 2551 |
| /glossary/tricep-extension/ | Training | 3 | 2341 |
| /glossary/calf-raise/ | Training | 3 | 2582 |
| /glossary/leg-day/ | Training | 3 | 2453 |
| /glossary/free-weights/ | Training | 3 | 2389 |
| /glossary/tabata/ | Training | 3 | 2330 |

## C. Keep noindex, keep live (no change)

283 glossary terms with low demand. Proposal: leave as is; consider deleting (410) the ones with no rich content and no internal links in the next pass.

## D. Exercises on the fallback template (noindex)

| URL | Muscle | Equipment | Proposal |
|---|---|---|---|
| /exercises/21s-bicep-curl/ | Biceps | Barbell | NOINDEX (already) — improve if demand, else keep live |
| /exercises/reverse-curl/ | Forearms | EZ Bar | NOINDEX (already) — improve if demand, else keep live |
| /exercises/drag-curl/ | Biceps | Barbell | NOINDEX (already) — improve if demand, else keep live |
| /exercises/resistance-band-curl/ | Biceps | Resistance Band | NOINDEX (already) — improve if demand, else keep live |
| /exercises/kettlebell-curl/ | Biceps | Kettlebell | NOINDEX (already) — improve if demand, else keep live |
| /exercises/chin-up-curl-hold/ | Biceps | Bodyweight | NOINDEX (already) — improve if demand, else keep live |
| /exercises/cable-kickback/ | Triceps | Cable | NOINDEX (already) — improve if demand, else keep live |
| /exercises/machine-tricep-extension/ | Triceps | Machine | NOINDEX (already) — improve if demand, else keep live |
| /exercises/jm-press/ | Triceps | Barbell | IMPROVE (priority — written in this release) |
| /exercises/tate-press/ | Triceps | Dumbbell | NOINDEX (already) — improve if demand, else keep live |
| /exercises/resistance-band-pushdown/ | Triceps | Resistance Band | NOINDEX (already) — improve if demand, else keep live |
| /exercises/single-arm-cable-pushdown/ | Triceps | Cable | NOINDEX (already) — improve if demand, else keep live |
| /exercises/cross-body-tricep-extension/ | Triceps | Dumbbell | NOINDEX (already) — improve if demand, else keep live |
| /exercises/wrist-curl/ | Forearms | Barbell | NOINDEX (already) — improve if demand, else keep live |
| /exercises/reverse-wrist-curl/ | Forearms | Barbell | NOINDEX (already) — improve if demand, else keep live |
| /exercises/dumbbell-wrist-curl/ | Forearms | Dumbbell | NOINDEX (already) — improve if demand, else keep live |
| /exercises/plate-pinch/ | Forearms | Other | NOINDEX (already) — improve if demand, else keep live |
| /exercises/wrist-roller/ | Forearms | Other | NOINDEX (already) — improve if demand, else keep live |
| /exercises/behind-the-back-wrist-curl/ | Forearms | Barbell | NOINDEX (already) — improve if demand, else keep live |
| /exercises/pause-squat/ | Quads | Barbell | NOINDEX (already) — improve if demand, else keep live |
| /exercises/zercher-squat/ | Quads | Barbell | NOINDEX (already) — improve if demand, else keep live |
| /exercises/pendulum-squat/ | Quads | Machine | NOINDEX (already) — improve if demand, else keep live |
| /exercises/sissy-squat/ | Quads | Bodyweight | NOINDEX (already) — improve if demand, else keep live |
| /exercises/jump-squat/ | Quads | Bodyweight | NOINDEX (already) — improve if demand, else keep live |
| /exercises/belt-squat/ | Quads | Machine | NOINDEX (already) — improve if demand, else keep live |
| /exercises/cyclist-squat/ | Quads | Barbell | NOINDEX (already) — improve if demand, else keep live |
| /exercises/standing-leg-curl/ | Hamstrings | Machine | NOINDEX (already) — improve if demand, else keep live |
| /exercises/glute-ham-raise/ | Hamstrings | Machine | NOINDEX (already) — improve if demand, else keep live |
| /exercises/cable-romanian-deadlift/ | Hamstrings | Cable | NOINDEX (already) — improve if demand, else keep live |
| /exercises/kettlebell-romanian-deadlift/ | Hamstrings | Kettlebell | NOINDEX (already) — improve if demand, else keep live |
| /exercises/stability-ball-leg-curl/ | Hamstrings | Other | NOINDEX (already) — improve if demand, else keep live |
| /exercises/resistance-band-leg-curl/ | Hamstrings | Resistance Band | NOINDEX (already) — improve if demand, else keep live |
| /exercises/single-leg-glute-bridge/ | Glutes | Bodyweight | NOINDEX (already) — improve if demand, else keep live |
| /exercises/cable-pull-through/ | Glutes | Cable | NOINDEX (already) — improve if demand, else keep live |
| /exercises/banded-hip-abduction/ | Glutes | Resistance Band | NOINDEX (already) — improve if demand, else keep live |
| /exercises/frog-pump/ | Glutes | Bodyweight | NOINDEX (already) — improve if demand, else keep live |
| /exercises/machine-hip-thrust/ | Glutes | Machine | NOINDEX (already) — improve if demand, else keep live |
| /exercises/smith-machine-hip-thrust/ | Glutes | Smith Machine | NOINDEX (already) — improve if demand, else keep live |
| /exercises/curtsy-lunge/ | Glutes | Dumbbell | NOINDEX (already) — improve if demand, else keep live |
| /exercises/fire-hydrant/ | Glutes | Bodyweight | NOINDEX (already) — improve if demand, else keep live |
| /exercises/donkey-kick/ | Glutes | Bodyweight | NOINDEX (already) — improve if demand, else keep live |
| /exercises/bulgarian-glute-bridge/ | Glutes | Bodyweight | NOINDEX (already) — improve if demand, else keep live |
| /exercises/smith-machine-calf-raise/ | Calves | Smith Machine | NOINDEX (already) — improve if demand, else keep live |
| /exercises/dumbbell-calf-raise/ | Calves | Dumbbell | NOINDEX (already) — improve if demand, else keep live |
| /exercises/single-leg-calf-raise/ | Calves | Bodyweight | NOINDEX (already) — improve if demand, else keep live |
| /exercises/donkey-calf-raise/ | Calves | Machine | NOINDEX (already) — improve if demand, else keep live |
| /exercises/barbell-calf-raise/ | Calves | Barbell | NOINDEX (already) — improve if demand, else keep live |
| /exercises/captain-s-chair-leg-raise/ | Core | Machine | NOINDEX (already) — improve if demand, else keep live |
| /exercises/dead-bug/ | Core | Bodyweight | NOINDEX (already) — improve if demand, else keep live |
| /exercises/bird-dog/ | Core | Bodyweight | NOINDEX (already) — improve if demand, else keep live |
| /exercises/flutter-kick/ | Core | Bodyweight | NOINDEX (already) — improve if demand, else keep live |
| /exercises/toe-touch/ | Core | Bodyweight | NOINDEX (already) — improve if demand, else keep live |
| /exercises/v-up/ | Core | Bodyweight | NOINDEX (already) — improve if demand, else keep live |
| /exercises/decline-sit-up/ | Core | Bodyweight | NOINDEX (already) — improve if demand, else keep live |
| /exercises/machine-crunch/ | Core | Machine | NOINDEX (already) — improve if demand, else keep live |
| /exercises/woodchopper/ | Core | Cable | NOINDEX (already) — improve if demand, else keep live |
| /exercises/pallof-press/ | Core | Cable | NOINDEX (already) — improve if demand, else keep live |
| /exercises/hollow-body-hold/ | Core | Bodyweight | NOINDEX (already) — improve if demand, else keep live |
| /exercises/dragon-flag/ | Core | Bodyweight | NOINDEX (already) — improve if demand, else keep live |
| /exercises/l-sit/ | Core | Bodyweight | NOINDEX (already) — improve if demand, else keep live |
| /exercises/plank-with-shoulder-tap/ | Core | Bodyweight | NOINDEX (already) — improve if demand, else keep live |
| /exercises/kettlebell-windmill/ | Core | Kettlebell | NOINDEX (already) — improve if demand, else keep live |
| /exercises/cable-woodchop-low-to-high/ | Core | Cable | NOINDEX (already) — improve if demand, else keep live |
| /exercises/reverse-crunch/ | Core | Bodyweight | NOINDEX (already) — improve if demand, else keep live |
| /exercises/smith-machine-shrug/ | Traps | Smith Machine | NOINDEX (already) — improve if demand, else keep live |
| /exercises/cable-shrug/ | Traps | Cable | NOINDEX (already) — improve if demand, else keep live |
| /exercises/trap-bar-shrug/ | Traps | Barbell | NOINDEX (already) — improve if demand, else keep live |
| /exercises/power-shrug/ | Traps | Barbell | NOINDEX (already) — improve if demand, else keep live |
| /exercises/behind-the-back-shrug/ | Traps | Barbell | NOINDEX (already) — improve if demand, else keep live |
| /exercises/neck-extension/ | Neck | Other | NOINDEX (already) — improve if demand, else keep live |
| /exercises/neck-harness-extension/ | Neck | Other | NOINDEX (already) — improve if demand, else keep live |
| /exercises/lateral-neck-flexion/ | Neck | Other | NOINDEX (already) — improve if demand, else keep live |
| /exercises/power-clean/ | Full Body | Barbell | NOINDEX (already) — improve if demand, else keep live |
| /exercises/hang-clean/ | Full Body | Barbell | NOINDEX (already) — improve if demand, else keep live |
| /exercises/clean-and-jerk/ | Full Body | Barbell | NOINDEX (already) — improve if demand, else keep live |
| /exercises/snatch/ | Full Body | Barbell | NOINDEX (already) — improve if demand, else keep live |
| /exercises/power-snatch/ | Full Body | Barbell | NOINDEX (already) — improve if demand, else keep live |
| /exercises/dumbbell-thruster/ | Full Body | Dumbbell | NOINDEX (already) — improve if demand, else keep live |
| /exercises/turkish-get-up/ | Full Body | Kettlebell | NOINDEX (already) — improve if demand, else keep live |
| /exercises/kettlebell-clean-and-press/ | Full Body | Kettlebell | IMPROVE (priority — written in this release) |
| /exercises/kettlebell-snatch/ | Full Body | Kettlebell | NOINDEX (already) — improve if demand, else keep live |
| /exercises/man-maker/ | Full Body | Dumbbell | NOINDEX (already) — improve if demand, else keep live |
| /exercises/devil-press/ | Full Body | Dumbbell | NOINDEX (already) — improve if demand, else keep live |
| /exercises/bear-crawl/ | Full Body | Bodyweight | NOINDEX (already) — improve if demand, else keep live |
| /exercises/battle-ropes/ | Full Body | Other | NOINDEX (already) — improve if demand, else keep live |
| /exercises/sled-push/ | Full Body | Other | NOINDEX (already) — improve if demand, else keep live |
| /exercises/sled-drag/ | Full Body | Other | NOINDEX (already) — improve if demand, else keep live |
| /exercises/medicine-ball-slam/ | Full Body | Other | NOINDEX (already) — improve if demand, else keep live |
| /exercises/wall-ball/ | Full Body | Other | NOINDEX (already) — improve if demand, else keep live |
| /exercises/clean-pull/ | Full Body | Barbell | NOINDEX (already) — improve if demand, else keep live |
| /exercises/high-knees/ | Cardio | Bodyweight | NOINDEX (already) — improve if demand, else keep live |
| /exercises/sprint-intervals/ | Cardio | Bodyweight | NOINDEX (already) — improve if demand, else keep live |
| /exercises/ski-erg/ | Cardio | Machine | NOINDEX (already) — improve if demand, else keep live |
| /exercises/shadow-boxing/ | Cardio | Bodyweight | NOINDEX (already) — improve if demand, else keep live |

## E. Indexed glossary terms (keep)

`set`, `rep-range`, `training-volume`, `training-intensity`, `training-frequency`, `superset`, `drop-set`, `deload`, `failure`, `reps-in-reserve`, `rpe`, `one-rep-max`, `amrap`, `emom`, `push-pull-legs`, `upper-lower-split`, `full-body-workout`, `workout-split`, `circuit-training`, `hiit`, `liss`, `cardio`, `aerobic-exercise`, `warm-up`, `range-of-motion`, `overtraining`, `squat`, `deadlift`, `wilks-score`, `cutting`, `lean-bulk`, `recomposition`, `body-fat-percentage`, `peak-week`, `muscle-pump`, `isolation-exercise`, `compound-exercise`, `protein`, `carbohydrates`, `dietary-fat`, `calorie`, `caloric-deficit`, `caloric-surplus`, `maintenance-calories`, `bmr`, `neat`, `energy-balance`, `micronutrients`, `fiber`, `omega-3-fatty-acids`, `essential-amino-acids`, `branched-chain-amino-acids`, `16-8-fasting`, `clean-eating`, `ketogenic-diet`, `ketosis`, `mediterranean-diet`, `plant-based-diet`, `vegan-diet`, `electrolytes`, `glycogen`, `insulin`, `creatine-monohydrate`, `protein-powder`, `caffeine`, `fat-burner`, `fish-oil`, `vitamin-d`, `magnesium`, `collagen`, `ashwagandha`, `probiotics`, `muscle-protein-synthesis`, `vo2-max`, `testosterone`, `quadriceps`, `hamstrings`, `gluteus-maximus`, `biceps-brachii`, `triceps-brachii`, `core`, `hip-hinge`, `dip`, `handstand`, `plyometrics`, `functional-training`, `rest-day`, `stretching`, `cold-plunge`, `massage-gun`, `bicep-curl`
