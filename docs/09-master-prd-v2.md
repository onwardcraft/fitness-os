# 09 — Master PRD v2 — Fitness OS

**Status:** Active build spec (supersedes the scoping in `07-prd.md` for product direction)
**Last updated:** 2026-06-21
**Benchmarked against:** GYMVERSE (workout app), MacroFactor, Hevy, Strong, MyFitnessPal
**Companion docs:** `01` stack · `02` architecture · `03` DB · `04` API · `05` security · `06` UX · `08` roadmap

---

## 1. Executive summary

Fitness OS is a mobile-responsive, installable web app (Expo Router universal → web/iOS/Android) that is a **daily fitness operating system**, not just a workout logger. It tells you *exactly what to do today across your whole day* — wake, water, supplements, pre-workout, the gym session, meals, sleep — tracks every rep and gram, scores your day, and keeps you progressing with an AI coach and a game layer.

Competitors like GYMVERSE nail **training content** (equipment-aware plans, exercise media, periodization) but are *workout-only*, static, and have no daily-life layer, no food logging, no AI, and weak gamification. Fitness OS combines their training depth with a **Daily OS + Coach AI + Game/Community** that they structurally lack.

**Current build status:** auth, AI-chatbot onboarding with multi-option plan generation, daily timeline + nightly score, workout logging, progressive-overload engine, nutrition/water/weight logging, and the Cloudflare backend + CI/CD are **live and verified**. This PRD defines the full target product and the path from here.

---

## 2. Vision, goals, differentiation

### Vision
> The single operating system for transforming your body — it runs your whole day, proves you're progressing, and makes consistency a game you want to win.

### The four product pillars
1. **Daily OS** — a time-ordered playbook for the entire day (workout + nutrition + water + supplements + sleep + habits), with a nightly score. *(GYMVERSE has none of this.)*
2. **Smart Training** — equipment-aware, periodized programs; rich exercise media; swap-any-exercise; progressive-overload recommendations; PR tracking.
3. **Coach AI** — conversational onboarding that builds your plan, adaptive guidance, and "ask your coach" chat.
4. **Game & Community** — score, streaks, achievements, weekly leaderboard, and a social feed.

### Differentiation table
| Capability | GYMVERSE | Fitness OS |
|---|---|---|
| Equipment-aware periodized training | ✅ | 🆕 (planned, parity) |
| Exercise media + swap + body-map | ✅ | 🆕 (planned, parity) |
| Daily lifestyle timeline (water/supps/sleep/meals) | ❌ | ✅ built |
| Real food/macro logging | ❌ (targets only) | ✅ built |
| AI coach (onboarding + chat) | ❌ | ✅ onboarding built; chat planned |
| Daily score + streaks + leaderboard | ⚠️ badges only | ✅ score built; rest planned |
| Community feed | ❌ | 🆕 planned |
| Progressive-overload recommendations | ⚠️ implicit | ✅ built |

### Success metrics
- **North Star:** days/week a user completes ≥80% of their daily timeline (the "green day" rate).
- Activation: % completing onboarding + first workout in 48h (≥60%).
- Engagement: D30 retention ≥40%; median daily check-ins ≥4.
- Training: weekly logged workouts/active user ≥3.
- Monetization (when on): trial→paid ≥5%.

---

## 3. Personas
- **Ritik — disciplined transformer (primary):** 24, recomp goal, trains 5×/wk at 5:30am, wants the full day run for him + visible progress + progression guidance. (Full profile in `07-prd.md §3`.)
- **Aisha — busy beginner:** needs low-friction guidance, encouragement, equipment-flexible plans (home/minimal gear).
- **Marcus — data optimizer:** wants PR graphs, volume, TDEE adaptation, export.

---

## 4. Information architecture & navigation

**Bottom tabs (mobile-first):** **Today · Train · Nutrition · Progress · Coach**, with a center **＋ quick-add** (water / meal / weight / photo / start workout). Settings via avatar in the header.

> Note: we add **Coach** (AI) as a first-class tab — a deliberate departure from GYMVERSE's Workout/Exercises/Library/Progress/Settings, reflecting our AI + daily-OS positioning.

### Screen inventory (target)
Auth (3) · Onboarding funnel (chatbot + steps) · Today/timeline · Day score recap · Train (today's session + week strip + periodization) · Active workout logger (set grid, rest timer, swap) · Exercise library + body-map + exercise detail (media) · Program/plan library · Program editor · Nutrition day + food search/create + barcode · Water · Supplements · Weight · Measurements · Progress photos + compare · Sleep · Habits/streaks · Goals · Progress (activity: PR graphs, achievements; body: measurements, nutrition, photos) · Leaderboard · Feed (later) · Coach chat · Settings (profile, equipment, units, reminders, integrations, premium).

---

## 5. Functional requirements by module

Legend: ✅ built · 🔨 partial/needs UI · 🆕 planned. Priority P0 (next) → P3.

### 5.1 Onboarding (the conversion engine)
Combine our **AI chatbot** with GYMVERSE's **funnel best-practices**.

- **FR-ON-1 ✅** Conversational data capture: age, height, weight, sex, goal, experience, activity, training days.
- **FR-ON-2 ✅** Multi-option plan generation (workout splits + nutrition targets) with recommended pre-selected; apply writes program + targets + timeline.
- **FR-ON-3 🆕 P0 — Equipment & location:** "Where do you work out?" (Commercial / Small / Home / Bodyweight) → equipment checklist (benches, racks, machines, dumbbells, cables, bands…). Plans only use selected equipment. *(GYMVERSE parity; solves equipment flexibility.)*
- **FR-ON-4 🆕 P1 — Funnel polish:** progress indicator (X/N), Skip, "change anytime later" reassurance, and interstitial **value/proof/education** cards ("59% quit because no guidance", "start within 3 days → 5.7× results", social-proof avatars). Keep it tight (≤12 steps to first plan; advanced steps skippable).
- **FR-ON-5 🆕 P1 — Schedule mode:** Scheduled (calendar) vs Flexible (train anytime).
- **FR-ON-6 🆕 P1 — Muscle focus:** Full-body balance (recommended) vs Upper / Lower / Abs focus → adjusts volume.
- **FR-ON-7 🆕 P2 — Workout duration preference** (30-45 / 45-60 / 60-75 / 75-90) → sizes sessions.
- **FR-ON-8 🆕 P2 — Schedule first workout** (Today/Tomorrow) + reminders + optional Apple Health.
- **FR-ON-9 🆕 P2 — AI free-chat onboarding** (Coach AI) as an alternative to the stepper for users who prefer to talk.

### 5.2 Daily OS — timeline, score, habits *(our signature)*
- **FR-DO-1 ✅** Time-ordered daily timeline (wake, water, coffee, creatine, pre-workout, workout, meals, supplements, sleep), each a check box; workout row expands to exercises with set progress.
- **FR-DO-2 ✅** Live **daily score** (boxes hit / total + %) with motivational message; persisted in `daily_scores`.
- **FR-DO-3 🆕 P0 — Editable routine:** add/edit/remove/reorder timeline items, set times, link items to data (water amount, supplement, meal target). Generated/seeded from onboarding, fully user-customizable.
- **FR-DO-4 🆕 P1 — Nightly recap & streaks:** end-of-day summary ("You scored 82% — better than yesterday"), per-habit streaks (gym, protein, water, sleep, steps), streak freeze.
- **FR-DO-5 🆕 P1 — Habit calendar heatmap.**
- **FR-DO-6 🆕 P2 — Smart reminders** per timeline item (push/email), quiet hours.

### 5.3 Smart Training
- **FR-TR-1 ✅** Programs → days → exercises (sets/reps/rest); start session; log sets (weight/reps/✓), per-exercise & session notes; finish with totals.
- **FR-TR-2 ✅** Progressive-overload engine: volume, est-1RM, "increase to X kg" recommendation, hold/deload logic.
- **FR-TR-3 🆕 P0 — Exercise media library:** every exercise has demo image/video, primary/secondary muscle tags, equipment, instructions, difficulty. Seed from an open dataset (e.g. `free-exercise-db`, ~870 exercises w/ images, public domain) → store images in R2/Cloudflare Images.
- **FR-TR-4 🆕 P0 — Exercise swap (⇄):** replace any prescribed exercise with an alternative that hits the same primary muscle **and** is allowed by the user's equipment. One-tap, remembers preference.
- **FR-TR-5 🆕 P1 — Body-map browser:** tap a muscle on an anatomical figure → filtered exercise list; search; favorites.
- **FR-TR-6 🆕 P1 — Multi-week periodization:** programs have phases/weeks (e.g. "Week 1/5 – Foundations") with progressive volume/intensity; auto-advance week on completion.
- **FR-TR-7 🆕 P1 — Rest timer (in-workout):** auto-start on set complete, runs in background, configurable per exercise. *(Use the Durable-Object design in `02 §5`.)*
- **FR-TR-8 🆕 P1 — Warmup blocks** (general + per-muscle) prepended to sessions; toggle in settings.
- **FR-TR-9 🆕 P2 — Workout preview stats:** exercises count, estimated duration, estimated calories (from METs × bodyweight × time).
- **FR-TR-10 🆕 P2 — Plan/program library (marketplace):** browse prebuilt programs filtered by goal, equipment, days/week, muscle; "Start this plan" or "Do this day as a single workout".
- **FR-TR-11 🔨 P1 — Week strip + calendar** on Train tab; rate-your-plan feedback prompt.
- **FR-TR-12 ✅** Program editing API (create/edit/duplicate/archive) — needs richer UI (P1).

### 5.4 Nutrition *(we beat GYMVERSE here)*
- **FR-NU-1 ✅** Food DB (seed) + custom foods; log meals (breakfast/lunch/dinner/snack); macro totals vs targets; macro rings.
- **FR-NU-2 🆕 P1 — Recents/frequent foods first; quick re-log.**
- **FR-NU-3 🆕 P2 — Barcode scan + OpenFoodFacts** import; saved meals/recipes.
- **FR-NU-4 🆕 P2 — Adaptive TDEE** (MacroFactor-style): adjust targets from weight-trend vs intake.
- **FR-NU-5 🆕 P3 — AI meal logging** (describe or photo a meal → macros via Workers AI).

### 5.5 Body & progress
- **FR-BP-1 ✅** Daily weight log + history; **🔨 P1** smoothed trend line + goal line chart.
- **FR-BP-2 🆕 P0 — Body measurements UI:** waist/chest/arms/shoulders/thighs/neck (+hips/calves/forearms) with bar visualization + "since last" deltas. (Schema exists in `03`.)
- **FR-BP-3 🆕 P1 — Progress photos:** front/side/back, private (R2 presigned, see `02 §7`), before/after compare slider.
- **FR-BP-4 🆕 P1 — Per-exercise PR graphs:** track any exercise → line chart of top weight/est-1RM with PR markers ("Track Exercise").
- **FR-BP-5 🆕 P1 — Activity analytics:** workouts count, hours in gym, total volume, period filters (1W/1M/6M/1Y/All).
- **FR-BP-6 🆕 P2 — Sleep tracking** (bedtime/wake/duration, trend).

### 5.6 Coach AI
- **FR-AI-1 🆕 P1 — Conversational onboarding** option (Workers AI) that asks/refines and generates the plan in natural language.
- **FR-AI-2 🆕 P1 — "Ask your coach" chat:** equipment substitutions, form cues, "I'm sore, what should I do?", plan tweaks. Grounded in the user's plan/data.
- **FR-AI-3 🆕 P2 — Proactive nudges:** weekly review, plateau detection, deload suggestions.
- **Provider:** Cloudflare **Workers AI** (native `env.AI`, free tier, data in-platform) with a provider seam to swap in Gemini/Claude. All AI features degrade to deterministic logic if unavailable. *(Rationale in chat history; do NOT use third-party key-proxy repos for user health data.)*

### 5.7 Game & community
- **FR-GC-1 ✅** Daily score (foundation).
- **FR-GC-2 🆕 P1 — Streaks & achievements/badges** (shareable), XP/levels from daily scores + PRs.
- **FR-GC-3 🆕 P2 — Weekly leaderboard:** rank users by weekly score/volume/consistency; opt-in; friends + global. Reads `daily_scores` + weekly rollups.
- **FR-GC-4 🆕 P3 — Social feed:** posts (workouts, tips, photos), likes/comments, follow, share achievements. Moderation + privacy controls.

### 5.8 Integrations & platform
- **FR-PL-1 🆕 P2 — Apple Health / Google Fit:** import steps, weight, sleep; export workouts/calories (close rings).
- **FR-PL-2 🆕 P2 — Choose Model** (male/female) for exercise media.
- **FR-PL-3 🆕 P1 — Settings depth:** profile/account, equipment, units (kg/lb, cm/in), rest timer, warmup, sounds, reminders, integrations, data export/delete.
- **FR-PL-4 ✅** Auth (email/password, bearer token). **🆕 P2** OAuth (Apple/Google), email verification, 2FA, device management. *(Production: migrate to Better Auth per `01 §6`.)*

### 5.9 Monetization
- **FR-MON-1 🆕 P2 — Premium tier:** free core (daily OS, logging, one plan); premium unlocks AI coach, full plan library, advanced analytics, unlimited exercise tracking, leaderboard cosmetics.
- **FR-MON-2 🆕 P2 — Billing:** web via Stripe; iOS/Android via **RevenueCat** (StoreKit/Play Billing) to abstract the 15-30% store fee. 7-day trial. *(Avoid GYMVERSE's over-aggressive gating — keep the daily OS free to drive the habit/North Star.)*

---

## 6. Onboarding funnel spec (target)

Order (skippable steps marked ‡), ≤ to first usable plan, then optional depth:
1. Welcome / value hero ("Your plan for max results", social proof 150k ★).
2. **Goal** (lose fat / build muscle / recomp / maintain).
3. ‡ Challenge (motivation/consistency/guidance/variety) → personalizes copy.
4. ‡ Education interstitial ("59% quit without guidance").
5. Muscle focus (Full-body balance ★ / Upper / Lower / Abs).
6. Experience (≤1mo … 2yr+) + train-regularly status.
7. **Where you train** + **equipment checklist** *(P0)*.
8. **Frequency** (days/week) + Scheduled/Flexible.
9. ‡ Duration preference.
10. Body data (age/height/weight/sex/activity) → **TDEE + calorie/protein targets** screen.
11. ‡ Apple Health, ‡ schedule first workout, ‡ reminders.
12. ‡ Motivation interstitial ("start within 3 days → 5.7× results").
13. **Generate plan → show workout + nutrition options → apply → Today.**
- Account creation can be deferred to after plan reveal (GYMVERSE pattern) to maximize completion, or up-front (current). A/B later.
- **AI alternative:** "Prefer to chat? Talk to your coach instead" → Coach AI flow producing the same structured output.

---

## 7. Data model additions (beyond `03`)
New/extended tables (Drizzle/D1):
- `equipment` (catalog: name, category, image) and `user_equipment` (user_id, equipment_id, available).
- `exercises` extend: `video_url`, `image_key`, `secondary_muscles`, `difficulty`, `equipment_id`, `model` (m/f), `mechanic` (compound/isolation).
- `exercise_alternatives` (exercise_id ↔ alt_exercise_id, by muscle) for swap.
- `programs` extend: `weeks` (periodization), `phase_name`; `program_weeks`/`day_exercises` carry week index + progression rule.
- `routine_items` extend: linkage metadata (already JSON `meta`); add `enabled`, `reminder_time`.
- `achievements` (key, name, icon, criteria) + `user_achievements`.
- `streaks` (user_id, habit_key, current, best, last_date).
- `exercise_tracking` (user-selected exercises for PR graphs) — or derive from `set_logs` + `overload_state`.
- `weekly_scores` (user_id, week_start, score, volume, workouts) for leaderboard.
- `posts`, `post_likes`, `post_comments`, `follows` (feed, later).
- `subscriptions` (user_id, tier, status, provider, renews_at).
All multi-tenant (`user_id` scoped), migrations forward-only.

---

## 8. Non-functional, security, infra
Inherit `05` (server sessions→Better Auth, row-level isolation, CSRF, rate limits, private R2 for photos, audit logs, GDPR export/delete) and `01`/`02` (Cloudflare Workers + D1 + R2 + KV + Queues + Cron + Durable Objects; Workers AI for Coach). Targets: dashboard TTI <2.5s mobile, API p95 <200ms, 99.9% uptime, offline-tolerant logging.

---

## 9. Roadmap / build order

**Phase A — Training-content parity with GYMVERSE (next, P0):**
1. Exercise media library (seed `free-exercise-db` → R2) + muscle tags + exercise detail screen.
2. Equipment model + onboarding "where/equipment" step + equipment-aware plan generation.
3. Exercise **swap (⇄)**.
4. Editable daily routine (FR-DO-3) + body **measurements UI** (FR-BP-2).

**Phase B — Engagement & depth (P1):**
5. Streaks + achievements + nightly recap; per-exercise PR graphs + activity analytics.
6. Rest timer (DO), warmup blocks, week strip + periodization.
7. Progress photos; weight trend chart; Coach AI chat (Workers AI).
8. Settings depth + reminders; program/plan library.

**Phase C — Reach & monetization (P2-P3):**
9. Apple Health/Google Fit; barcode + adaptive TDEE; OAuth/2FA.
10. Weekly leaderboard; premium + RevenueCat/Stripe.
11. Social feed; AI meal logging; native app polish.

Effort/risk detail extends `08-development-roadmap.md`.

---

## 10. Acceptance criteria — Phase A (next sprint)
- **Exercise media:** ≥300 exercises with image + muscle tags searchable; exercise detail shows demo + instructions; offline-cached.
- **Equipment:** onboarding captures gym type + equipment; generated plans contain only allowed-equipment exercises; "Bodyweight" produces a valid no-equipment plan.
- **Swap:** on any prescribed exercise, ⇄ shows alternatives for the same primary muscle filtered by equipment; selecting one updates the session/day and is remembered.
- **Routine editor:** user can add/edit/reorder/delete timeline items with times; changes reflect on Today and in the score denominator.
- **Measurements:** user logs all six measurements; sees current values + delta-since-last; data persists and charts.
- Each ships behind a flag, with tests (unit + a Playwright pass over the flow), mobile + desktop responsive, dark mode.

---

## 11. What's already done (reference)
✅ Auth (bearer token) · AI-chatbot onboarding + multi-option plan gen + apply · Daily timeline + check + score · Workout logging + progressive-overload engine + recommendations · Nutrition (foods/meals/macros) · Water · Weight + history · Programs/days/exercises seed + idempotent backfill · Today/Train(workout)/Nutrition/Progress/Onboarding screens (Expo Router universal, web-verified) · Cloudflare Workers + D1 + Drizzle backend · GitHub CI/CD → Cloudflare. See git history and `RUNNING.md`.
