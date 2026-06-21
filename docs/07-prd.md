# 07 — Product Requirements Document (PRD)
## Fitness OS — A Personal Fitness Operating System

**Version:** 1.0 (Phase 1 locked)
**Owner:** Product
**Status:** Ready for engineering
**Companion docs:** `01`–`06` (research, architecture, DB, API, security, UX), `08-development-roadmap.md`

---

## 1. Executive summary

Fitness OS is a mobile-responsive web application (installable PWA) that unifies the entire fitness-tracking surface — workouts, progressive overload, nutrition, water, supplements, weight, body measurements, progress photos, sleep, habits, goals, and analytics — into a single product that behaves like a personal coach. Today, a serious lifter juggles 4–5 apps (Strong for lifting, MyFitnessPal for food, a notes app for measurements, a separate habit tracker). Fitness OS replaces that stack with one source of truth that answers, at any moment: *what do I do today, am I progressing, and did I hit my targets?*

It is built greenfield on a **Cloudflare-first** edge stack (Next.js on Workers via OpenNext, Hono API, D1, R2, Drizzle, Better Auth), deployed through GitHub CI/CD, engineered to run free-to-cheap for one user and scale cleanly to thousands. Phase 1 targets a single power user (the primary persona) but every schema and service boundary is multi-tenant from day one.

**The wedge:** the fastest, most motivating *workout-logging + progressive-overload* experience on the web, with nutrition and body tracking tight enough that users never need a second app.

---

## 2. Product vision & goals

### Vision
> The single operating system for transforming your body — it tells you what to do today, records every rep and gram effortlessly, and proves you're progressing.

### Goals (what success looks like)
| Goal | Description |
|---|---|
| G1 — Effortless logging | Logging a set or meal takes < 3 taps; never lose data; works offline. |
| G2 — Visible progress | Every metric trends over time; progressive overload is automatic and proactive. |
| G3 — One source of truth | All fitness data in one place, owned by the user, exportable. |
| G4 — Coach-like guidance | The app tells you today's plan and *what to change* (weight increments, target gaps). |
| G5 — Production-grade | Secure, reliable, backed-up, scalable, mobile-first. |

### Non-goals (Phase 1)
- Social/community features, sharing, leaderboards.
- Native iOS/Android apps (PWA only; native is Phase 3).
- Wearable/HealthKit/Google Fit sync (Phase 2+).
- AI meal photo recognition / coaching chat (Phase 3).
- Multi-user coaching (coach↔client) (future).
- Payments/billing (introduced when SaaS commercialization begins).

### Success metrics (North Star + supporting)
- **North Star:** weekly *logged* workouts per active user (target: ≥3).
- Activation: % of signups completing onboarding + first workout within 48h (target ≥60%).
- Adherence: D30 retention (target ≥40% for engaged signups).
- Logging friction: median taps/time to log a set (target < 3 taps / < 5s).
- Data integrity: 0 cross-user data leaks; < 0.1% failed writes.
- Reliability: 99.9% monthly uptime; API p95 < 200ms.

---

## 3. User personas

### Persona 1 — "Ritik," the disciplined transformer (PRIMARY, Phase 1)
- Male, 24, 75kg, 178cm. Goal: lose belly fat **and** build muscle (recomp), improve physique, maintain nutrition discipline.
- Trains 5×/week at 5:30 AM: **Mon Push · Tue Pull · Wed Legs · Thu Rest · Fri Upper · Sat Legs+Abs · Sun Rest**. Wakes 5:00 AM.
- Wants: know today's workout instantly, beat last session (progressive overload), hit ~160g protein and 4L water, track weight trend, see the body change in photos/measurements.
- Frustrations: switching between Strong + MFP + notes; manual progression math; losing history behind paywalls.
- Tech: high comfort, phone-primary at the gym, occasional desktop review.

### Persona 2 — "Aisha," the busy beginner (SECONDARY, Phase 2 reach)
- Female, 30, wants to lose fat and build a habit. Needs guidance, low cognitive load, encouragement, simple targets. Will churn if logging is tedious or the tone is judgmental.

### Persona 3 — "Marcus," the data-driven optimizer (TERTIARY)
- Intermediate lifter who loves analytics: volume landmarks, est-1RM curves, TDEE adaptation, export to spreadsheets. Stress-tests the analytics depth.

(Personas 2–3 inform that Phase 1 must not architecturally preclude guidance, encouragement, and deep analytics — even where those features ship later.)

---

## 4. Scope overview (feature → phase)

| Feature area | Phase 1 (MVP) | Phase 2 | Phase 3 |
|---|---|---|---|
| Auth (signup/login/verify/reset/profile) | ✅ | OAuth, 2FA, sessions mgmt | — |
| Workout programs & exercise library | ✅ | program templates marketplace | AI auto-programming |
| Active workout logging | ✅ | supersets UX, plate calc, RPE coaching | Apple Watch companion |
| Progressive overload engine | ✅ | deload detection, volume landmarks | ML-based suggestions |
| Nutrition (foods, meals, macros) | ✅ | barcode, OpenFoodFacts, recipes | photo recognition |
| Water / Supplements | ✅ | smart reminders | — |
| Weight / Measurements | ✅ | trend smoothing, TDEE adaptation | scale integrations |
| Progress photos | ✅ | auto-align, timelapse | body-comp AI |
| Sleep | ✅ (manual) | wearable sync | — |
| Habits / streaks | ✅ | custom habits | — |
| Goals | ✅ | goal templates, projections | — |
| Analytics / reports | ✅ (core) | advanced + yearly transformation | AI insights |
| Notifications | ✅ (push + email reminders) | smart timing | — |

---

## 5. Functional requirements

Numbered as `FR-<area>-<n>`. Each has acceptance criteria in §8. "The system" = Fitness OS.

### 5.1 Authentication (FR-AUTH)
- **FR-AUTH-1 Signup:** user registers with name, email, password, confirm password. Email uniqueness enforced; password strength validated; breached-password rejected.
- **FR-AUTH-2 Email verification:** signup sends a verification email; account is `unverified` until confirmed; unverified users can log in but are gated to a "verify your email" state for sensitive actions; resend supported.
- **FR-AUTH-3 Login:** email + password; "remember me" extends session; generic errors; rate-limited.
- **FR-AUTH-4 Forgot/reset:** request reset by email (always succeeds outwardly); single-use, 1h token; reset invalidates other sessions.
- **FR-AUTH-5 Logout / change password:** authed logout; change password requires current password.
- **FR-AUTH-6 Profile setup wizard:** post-verify, collect age, height, weight, gender, fitness goal, activity level, experience, target weight, target calories, target protein/carbs/fat, water goal, sleep goal, training schedule, wake/gym time. Auto-suggest calorie/macro targets from inputs. Completing it seeds a starter program + library and unlocks the app.

### 5.2 Dashboard / Today (FR-DASH)
- **FR-DASH-1:** show today's workout (day name, exercises, target sets×reps) with a primary **Start Workout** action (or **Resume** if active).
- **FR-DASH-2:** show today's goal progress bars: calories, protein, carbs, fat, water, sleep, steps.
- **FR-DASH-3:** show summary cards: calories consumed, protein consumed, workout completed (y/n), water consumed, weight trend (Δ).
- **FR-DASH-4:** quick actions: Start Workout, Log Meal, Add Weight, Add Water, Add Measurement.
- **FR-DASH-5:** show habit streak chips. All values reflect the user's timezone "today."

### 5.3 Workout management (FR-WK)
- **FR-WK-1 Programs:** create, edit, duplicate, archive programs.
- **FR-WK-2 Days:** a program has named days (Push/Pull/Legs/Upper/Legs+Abs/Rest), optionally mapped to weekdays, ordered.
- **FR-WK-3 Day exercises:** each day lists exercises with target sets, target reps (or range), optional target weight, rest seconds, order, optional superset grouping.
- **FR-WK-4 Exercise library:** searchable/filterable by category & muscle; global seed library + user-created customs with name, category, muscle group, equipment, instructions, video URL, image.
- **FR-WK-5 Starter program:** onboarding seeds the persona's PPL/Upper/Legs+Abs split as an editable default.

### 5.4 Active workout / logging (FR-LOG) — core
- **FR-LOG-1 Start:** starting a session instantiates `workout_session` (status=active) seeding exercise logs from the day template; opens a live (Durable Object) session.
- **FR-LOG-2 Set grid:** per exercise, show target, a row per set with **previous performance**, weight, reps, and a completed checkbox.
- **FR-LOG-3 Record:** user edits weight and reps per set and ticks completed; values pre-filled from last time; numeric keypad on focus.
- **FR-LOG-4 Rest timer:** ticking a set starts/resets a rest timer that survives backgrounding (server-owned); configurable per exercise.
- **FR-LOG-5 Add/remove sets;** mark warmup sets; optional RPE.
- **FR-LOG-6 Notes:** per-exercise free-text note (e.g. "Felt strong today"); per-session note.
- **FR-LOG-7 Autosave & offline:** every change autosaves; offline changes queue and replay (idempotent); a session can be resumed across devices.
- **FR-LOG-8 Finish:** finishing computes totals (volume = Σ weight×reps, total sets, duration), marks complete, shows a summary, and triggers overload recompute.

### 5.5 Progressive overload engine (FR-PO)
- **FR-PO-1 Metrics:** per exercise compute volume (weight×reps×sets), top-set weight, total reps, estimated 1RM (Epley).
- **FR-PO-2 Progression series:** expose last-workout / last-week / last-month / all-time series for charts.
- **FR-PO-3 Recommendation:** when the user completes target reps on **all working sets** at a weight for **2 consecutive sessions**, recommend an increment (+2.5kg compound / +1.25kg isolation). Surface the recommendation on the dashboard and inline in the workout ("Increase to 42.5kg next session"). Hold/deload guidance when targets are missed.
- **FR-PO-4 PR detection:** flag new weight/volume/est-1RM PRs with a badge.

### 5.6 Nutrition (FR-NUT)
- **FR-NUT-1 Food DB:** searchable foods with calories, protein, carbs, fat per serving; global seed list (incl. the persona's foods) + user customs.
- **FR-NUT-2 Meals:** log meals by type (breakfast/lunch/dinner/snack) per day.
- **FR-NUT-3 Entries:** add food + quantity; system computes and snapshots macros; daily totals update live.
- **FR-NUT-4 Dashboard:** nutrition day view with macro rings and totals vs targets.
- **FR-NUT-5 Recents-first:** food search surfaces recent/frequent/custom foods first.

### 5.7 Water (FR-WAT)
- **FR-WAT-1:** quick-add buttons (250/500/750/1000 ml); custom amount.
- **FR-WAT-2:** track daily total vs goal (default 4L); weekly & monthly averages.
- **FR-WAT-3:** undo last add.

### 5.8 Supplements (FR-SUP)
- **FR-SUP-1:** define supplements (Creatine, Fish Oil, Vitamin D3, Magnesium, Ashwagandha, Multivitamin) with dose & schedule.
- **FR-SUP-2:** mark taken per day; optional reminders.

### 5.9 Weight (FR-WT)
- **FR-WT-1:** log daily weight (one per day, upsert); optional body-fat %.
- **FR-WT-2:** visualize daily/weekly/monthly with raw dots + smoothed trend line + goal line.

### 5.10 Measurements (FR-MEA)
- **FR-MEA-1:** log waist, chest, arms, shoulders, thighs, neck (+ optional hips/calves/forearms), one set per day.
- **FR-MEA-2:** compare over time with "since last" deltas.

### 5.11 Progress photos (FR-PH)
- **FR-PH-1:** upload front/side/back photos by date (private; direct-to-R2).
- **FR-PH-2:** gallery by date; side-by-side before/after comparison.
- **FR-PH-3:** delete; photos never public.

### 5.12 Sleep (FR-SL)
- **FR-SL-1:** log bedtime & wake time; duration computed; one per day; optional quality.
- **FR-SL-2:** average sleep + weekly trend; goal default 8h.

### 5.13 Habits (FR-HAB)
- **FR-HAB-1:** auto-trackable habits — gym completed, protein goal met, water goal met, sleep goal met, steps goal met — toggleable/derived.
- **FR-HAB-2:** current and best streaks; calendar heatmap.

### 5.14 Goals (FR-GO)
- **FR-GO-1:** create goals — weight (e.g. 75→70kg), protein/day, water/day, workout frequency/week, sleep/day, measurement targets.
- **FR-GO-2:** show progress (current vs target, % and projection); mark achieved/paused.

### 5.15 Analytics & reporting (FR-AN)
- **FR-AN-1:** period switcher daily/weekly/monthly/yearly.
- **FR-AN-2:** weight changes, strength changes (volume/est-1RM), nutrition compliance, habit compliance, workout completion.
- **FR-AN-3:** weekly and monthly reports; yearly transformation view (weight + measurements + photos + strength).

### 5.16 Notifications (FR-NO)
- **FR-NO-1:** web push + email reminders: time to workout, log meals, drink water, take supplements, weekly report ready.
- **FR-NO-2:** user-configurable reminder schedule & channels; in-app notification inbox; quiet hours.

### 5.17 Settings & account (FR-SET)
- **FR-SET-1:** units (kg/lb, cm/in), timezone, week start, targets, reminder prefs.
- **FR-SET-2:** export my data; delete account (grace + purge).

---

## 6. Non-functional requirements

| Category | Requirement |
|---|---|
| **Performance** | Dashboard TTI < 2.5s on mid-tier mobile/4G; API p95 < 200ms (edge, warm session); set-log round-trip feels instant (optimistic). |
| **Scalability** | 1 → thousands of users with no re-architecture; stateless Workers; D1 with aggregate tables; documented Neon scale path. |
| **Reliability** | 99.9% monthly uptime; no data loss on offline logging; idempotent writes; Queue retries + DLQ. |
| **Availability/DR** | D1 Time Travel (30d) + nightly R2 export; instant Worker rollback. |
| **Security** | See `05-security-design.md` — server sessions, Argon2id, CSRF, rate limits, CSP, private R2, audit logs, row-level isolation. |
| **Privacy/compliance** | GDPR-aligned export & delete; sensitive health/photo data minimized; no 3rd-party analytics on authed pages. |
| **Mobile responsiveness** | Mobile-first; installable PWA; offline logging; ≥44px touch targets. |
| **Accessibility** | WCAG 2.2 AA. |
| **Maintainability** | TypeScript end-to-end; shared Zod schemas; modular monolith with clean module boundaries; ≥70% unit coverage on domain logic. |
| **Observability** | Structured logs, error tracking (Sentry), uptime checks, SLO dashboards. |
| **Cost** | Runs within Cloudflare free/low tiers for single-digit users; linear, predictable scaling. |
| **i18n-ready** | Strings externalized; metric/imperial; tz-correct "today." |
| **Data portability** | Full export (JSON/CSV); no lock-in (S3-compatible R2, dialect-portable schema). |

---

## 7. User stories (selected, by epic)

> Format: *As a [persona], I want [capability], so that [outcome].* Full acceptance criteria in §8.

**Auth**
- As a new user, I want to sign up and verify my email so my account is secure and recoverable.
- As a returning user, I want "remember me" so I don't log in every gym visit.
- As a user who forgot my password, I want a reset link so I regain access without support.
- As a new user, I want a guided profile setup so the app is personalized from day one.

**Workout**
- As Ritik, I want to open the app and see today's workout so I start without thinking.
- As Ritik, I want each set pre-filled with last time's numbers so I know what to beat.
- As Ritik, I want to tick a set and have a rest timer start automatically so I pace correctly.
- As Ritik, I want a note per exercise ("felt strong today") so I remember context next time.
- As Ritik, I want my workout to keep saving even if my phone locks or signal drops so I never lose a session.
- As Ritik, I want a recommendation to add weight when I've earned it so progression isn't guesswork.

**Nutrition / water / supplements**
- As Ritik, I want to log a meal in a few taps using my frequent foods so I actually keep doing it.
- As Ritik, I want macro rings vs my targets so I know if I still need protein today.
- As Ritik, I want quick water buttons so logging hydration is frictionless.
- As Ritik, I want to tick off supplements and get reminders so I stay consistent.

**Body / photos / sleep**
- As Ritik, I want a weight trend line (not noisy daily numbers) so I see real progress.
- As Ritik, I want to compare progress photos side by side so I can see the change.
- As Ritik, I want to track measurements and see deltas so I confirm recomposition.
- As Ritik, I want to log sleep and see my average so I connect rest to performance.

**Habits / goals / analytics**
- As Ritik, I want streaks for gym/protein/water/sleep so I stay motivated.
- As Ritik, I want to set a 75→70kg goal and watch progress so I stay accountable.
- As Marcus, I want strength/volume charts and compliance % over time so I can optimize.
- As Ritik, I want weekly and monthly reports so I review without manual analysis.

**Platform**
- As any user, I want to export or delete all my data so I stay in control.
- As any user, I want reminders to nudge workouts/meals/water so I don't forget.

---

## 8. Acceptance criteria (Gherkin-style, key flows)

**FR-AUTH-1/2 Signup + verify**
```
Given I am on Sign Up
When I submit a unique email, matching strong passwords, and name
Then my account is created as unverified
And a verification email is sent within 60s
And I am told to check my email
When I click the verification link within its TTL
Then my account becomes verified and I proceed to onboarding
And reusing or expiring the link shows an appropriate message
```

**FR-AUTH-4 Reset**
```
Given I request a password reset for any email
Then the UI confirms "if an account exists, a link was sent" (no enumeration)
And a valid account receives a single-use link (TTL 1h)
When I set a new password via the link
Then I can log in with it
And all my other sessions are invalidated
```

**FR-LOG-2/3/4 Set logging**
```
Given I started today's "Push" session
When I open Bench Press
Then I see target 4×8 and each set row shows my previous performance
When I enter 42.5 kg and 8 reps and tick set 3 complete
Then the value is saved within 1s (optimistic, confirmed by server)
And a rest timer starts and continues if I lock my phone
When I reopen the app on another device
Then the same active session and its logged sets are present
```

**FR-LOG-7 Offline resilience**
```
Given I am mid-workout and lose connectivity
When I log two more sets
Then they are saved locally and the UI shows them
When connectivity returns
Then the sets sync exactly once (no duplicates) via idempotency keys
```

**FR-PO-3 Recommendation**
```
Given I completed 40kg × 8 on all 4 working sets of Bench for 2 consecutive sessions
When I finish the second session
Then the system recommends increasing to 42.5kg
And the recommendation appears on the dashboard and inline next session
```

**FR-NUT-3 Meal entry**
```
Given I am logging Breakfast on 2026-06-21
When I add "Eggs" x3 and "Oats" x1 serving
Then calories and macros for the meal and the day update immediately
And the dashboard protein/calorie rings reflect the new totals
```

**FR-WT-2 Weight trend**
```
Given I have ≥7 daily weights
When I view the weight chart
Then I see raw points, a smoothed trend line, and my goal line
And weekly/monthly views aggregate correctly in my timezone
```

**FR-PH-2 Photo compare**
```
Given I have a front photo from week 1 and week 8 (status=ready)
When I open Compare and select both
Then they display side by side with their dates
And the images load via short-lived signed URLs and are not publicly accessible
```

**FR-HAB-2 Streaks**
```
Given I met my water goal 5 days in a row
Then my water streak shows 5 and the heatmap marks those days
When I miss a day
Then the current streak resets but best streak is retained
```

**FR-SET-2 Delete account**
```
Given I request account deletion
Then my account enters a 30-day grace (soft-deleted, login blocked with restore option)
When the grace passes
Then all my D1 rows and R2 objects are purged and an audit entry is written
```

(Every FR in §5 has analogous criteria; these are the highest-risk representative flows for QA to expand into the full test matrix — see `08-development-roadmap.md` §Testing.)

---

## 9. User flows (concise)
1. **Onboarding:** Signup → Verify → Wizard(5) → seed program/library → Today.
2. **Daily loop:** Today → Start Workout → log sets (timer/notes) → Finish → summary/PRs → recommendations.
3. **Nutrition:** Today → ＋Meal → search (recents) → add food×qty → rings update.
4. **Hydration:** any screen → ＋Water → quick-add → day total.
5. **Body check (weekly):** Progress → log weight → log measurements → upload photos → compare.
6. **Review:** Analytics → period switch → reports; Goals → progress.
7. **Account:** Settings → units/targets/reminders → export/delete.

(Detailed flow diagrams in `02-system-architecture.md` §4–7.)

---

## 10. MVP definition (Phase 1 "done")
The MVP is shippable when a single user can, end to end, on mobile:
1. Sign up, verify, complete onboarding (with a seeded program & food/exercise library).
2. See "Today," start the prescribed workout, log every set with previous-performance + rest timer, add notes, finish, and receive a correct progressive-overload recommendation.
3. Log meals/water/supplements and see macro/water progress vs targets on the dashboard.
4. Log weight & measurements and see trends; upload and compare progress photos.
5. Log sleep; see habits & streaks; set and track at least one goal.
6. View daily/weekly/monthly analytics and a weekly report.
7. Receive at least workout/water/supplement reminders (push + email).
8. Export or delete their data.
All within the NFR bars (performance, security, offline logging, backups). No social, no native app, no wearable sync, no barcode/AI.

---

## 11. Future roadmap (product view)
- **Phase 2 — Depth & convenience:** OAuth + 2FA + device management; barcode scan + OpenFoodFacts integration + recipes; smart/adaptive reminders; weight-trend TDEE adaptation (MacroFactor-style); supersets UX, plate calculator; program templates; advanced + yearly analytics; wearable/HealthKit/Google Fit + steps/sleep sync; "recent account activity" view.
- **Phase 3 — Intelligence & reach:** AI auto-programming and deload detection (Workers AI); natural-language/photo meal logging; coaching insights; native iOS/Android (consuming the same `/api/v1`) + Apple Watch logging companion; scale-out to Neon Postgres + Analytics Engine; potential coach↔client and monetization (billing).

---

## 12. Open questions / decisions to confirm
1. **Steps source:** Phase 1 has no wearable sync — is manual step entry acceptable, or should the steps goal be hidden until Phase 2 device integration? (Default: manual entry, visible.)
2. **Calorie/macro auto-targets:** confirm formula (Mifflin-St Jeor + activity multiplier, −15% for fat loss / +10% for gain) and whether to expose the math.
3. **Email provider:** Resend vs MailChannels vs Cloudflare Email — confirm based on deliverability/region.
4. **Units default:** kg/cm assumed (persona); confirm imperial parity needed at launch.
5. **Single-tenant launch:** confirm we still want full multi-tenant scaffolding now (recommended yes — near-zero cost, avoids rewrite).

These are non-blocking; defaults are stated and can proceed unless overridden.
