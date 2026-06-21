# 08 — Development Roadmap & Delivery Plan

Estimates assume **1–2 full-stack engineers** familiar with TypeScript/React/Cloudflare. Ranges are calendar weeks; "pts" are relative complexity (Fibonacci). Adjust to team size.

---

## 1. Phasing at a glance

| Phase | Theme | Outcome | Rough duration (1–2 eng) |
|---|---|---|---|
| **0** | Foundation | Repo, CI/CD, infra, auth shell, design system | 2–3 wks |
| **1** | MVP | Everything in PRD §10 shippable to one user | 8–12 wks |
| **2** | Depth & convenience | OAuth/2FA, barcode, integrations, advanced analytics | 8–10 wks |
| **3** | Intelligence & reach | AI programming, native apps, scale-out | 12+ wks |

---

## 2. Phase 0 — Foundation (2–3 weeks)

| Workstream | Tasks | Pts |
|---|---|---|
| Repo & tooling | Monorepo (pnpm), TS strict, Biome/ESLint, Vitest, Playwright, commit hooks | 3 |
| Cloudflare infra | `wrangler.toml` envs (preview/staging/prod); D1, R2, KV, Queues, DO bindings; secrets via OIDC | 5 |
| CI/CD | GitHub Actions: typecheck→lint→test→migrate-check→build(OpenNext)→preview deploy; staging/prod gates; rollback runbook | 5 |
| App skeleton | Next 15 App Router on OpenNext; Hono mounted at `/api`; health route; problem+json errors | 3 |
| Data layer | Drizzle schema (all tables) + first migration; seed scripts (exercise + food libraries) | 5 |
| Auth shell | Better Auth wired to D1; signup/login/verify/reset/session; KV session cache | 5 |
| Design system | Tailwind + shadcn/ui setup; tokens; dark mode; core primitives; PWA shell | 5 |
| **Exit criteria** | A user can sign up, verify, log in; CI deploys preview per PR; migrations apply to staging | — |

---

## 3. Phase 1 — MVP (8–12 weeks)

Delivered in vertical slices (each slice is demoable & shippable behind a flag). Suggested order maximizes the core loop first.

### Sprint 1 — Onboarding + Today shell (1.5–2 wks)
- Profile setup wizard (5 steps) + target auto-suggest. `[8]`
- Seed starter program (PPL/Upper/Legs+Abs) + libraries on completion. `[5]`
- Today/dashboard shell: today's workout, goal bars, summary cards, quick actions (read-only wiring). `[8]`

### Sprint 2 — Exercise library + program editor (1.5–2 wks)
- Exercise library (search/filter, customs). `[5]`
- Program/day/day-exercise CRUD (create/edit/duplicate/archive, drag-order). `[8]`

### Sprint 3 — Active workout logging (the hero) (2–2.5 wks)
- `LiveWorkoutSession` Durable Object: rest timer, autosave, multi-device, WS. `[13]`
- Set grid UI: previous performance, weight/reps/✓, add/remove/warmup/RPE, notes. `[13]`
- Start/resume/finish; totals; offline write queue + idempotency; summary screen. `[8]`
- **Highest-risk slice — schedule a hardening buffer.**

### Sprint 4 — Progressive overload (1–1.5 wks)
- Overload compute (volume, top set, est-1RM) as queue worker on session-complete. `[8]`
- `overload_state` + recommendation rule + PR detection. `[5]`
- Progression charts + dashboard/inline recommendation surfacing. `[5]`

### Sprint 5 — Nutrition + water + supplements (1.5–2 wks)
- Food DB search (recents-first) + custom foods. `[5]`
- Meals + entries + macro snapshot + `nutrition_daily` rollup; macro rings. `[8]`
- Water quick-add + day/week/month; supplements define + log + reminders. `[5]`

### Sprint 6 — Body + photos + sleep (1.5–2 wks)
- Weight log + smoothed trend + goal line. `[5]`
- Measurements grid + deltas. `[3]`
- Progress photos: presign→R2→thumbnail queue→gallery→compare (private). `[8]`
- Sleep log + average/trend. `[3]`

### Sprint 7 — Habits, goals, analytics, notifications (2 wks)
- Habits (auto-derived + manual) + streaks + heatmap. `[5]`
- Goals CRUD + progress. `[5]`
- Analytics period switcher + weight/strength/nutrition/habit series (reads aggregate tables). `[8]`
- Cron rollups (`analytics_daily/weekly`, streak rollover, nightly export). `[8]`
- Notifications: Web Push subscribe, reminder scheduler (Cron→Queue), email reminders, in-app inbox, weekly report. `[8]`

### Sprint 8 — Hardening & launch (1.5–2 wks)
- Settings (units/tz/targets/reminders), export, delete-account flow. `[5]`
- Security checklist (`05` §13), a11y pass, performance budget, error tracking. `[8]`
- E2E suite (Playwright) over the §8 acceptance criteria; load smoke; backup/restore drill. `[8]`
- Beta with the primary user; fix; launch. `[5]`

**Phase 1 total ≈ 150–180 pts** → ~8–12 weeks for 1–2 engineers including buffer.

---

## 4. Phase 2 — Depth & convenience (8–10 weeks, highlights)
- OAuth (Google/Apple), 2FA (TOTP), device/session management screen. `[13]`
- Barcode scanning + OpenFoodFacts sync + recipes/saved meals. `[13]`
- Weight-trend-based **adaptive TDEE** & target suggestions (MacroFactor-style). `[8]`
- Supersets UX, plate calculator, deload detection, volume landmarks. `[8]`
- Wearable/HealthKit/Google Fit + steps/sleep import. `[13]`
- Smart reminder timing; quiet hours; richer push. `[5]`
- Advanced + yearly transformation analytics; program template library. `[8]`

---

## 5. Phase 3 — Intelligence & reach (12+ weeks, highlights)
- Workers AI: NL meal logging, form-note summarization, AI auto-programming. `[21]`
- Native iOS/Android (React Native/Expo) consuming `/api/v1`; Apple Watch logging. `[21+]`
- Scale-out: migrate analytics/heavy reads to Neon Postgres + Hyperdrive; Analytics Engine time-series. `[13]`
- Optional coach↔client + monetization/billing. `[13]`

---

## 6. Complexity & effort summary

| Area | Complexity | Why |
|---|---|---|
| Active workout + Durable Object | **High** | Real-time, multi-device, offline, autosave — the riskiest, highest-value code |
| Progressive overload engine | Medium | Pure logic but correctness-sensitive; well-specified rule |
| Analytics rollups | Medium | Get the materialization + tz + Cron right once |
| Nutrition logging | Medium | UX-speed critical; data model simple |
| Auth | Medium | Mostly Better Auth config + email infra |
| Photos | Medium | Presign + private R2 + thumbnail pipeline |
| Everything else (water/weight/measure/sleep/habits/goals) | Low–Medium | CRUD + charts on a solid schema |

---

## 7. Risks & mitigations

| Risk | Sev | Mitigation |
|---|---|---|
| OpenNext/Next-on-Workers edge cases | Med | Pin versions; stay in framework conventions; spike in Phase 0; TanStack Start fallback documented |
| Durable Object complexity/timeline | Med-High | Build behind a flag; fall back to debounced REST autosave if DO slips; isolate to active session only |
| Offline sync duplicates/conflicts | Med | Idempotency keys; last-write-wins per field; explicit E2E tests |
| D1 analytical limits | Med | Aggregate tables + Cron from day one; Analytics Engine + Neon path preserved by Drizzle |
| Timezone "today" bugs | Med | Centralize tz logic; store `log_date` in user tz; test across DST/offsets |
| Email deliverability | Low-Med | Reputable provider (Resend), SPF/DKIM/DMARC, monitor bounces |
| Scope creep into Phase 2 features | Med | MVP gate in PRD §10 is the contract; flag-gate extras |
| Sensitive-data exposure (photos) | High impact | Private R2, signed URLs, row-level authz, security checklist gate |

---

## 8. Technical-debt watchlist (decide consciously, revisit at scale)
- **D1 vs Postgres:** intentional debt — revisit when a single user's history rows or analytics latency cross thresholds; Drizzle keeps the switch cheap.
- **Manual aggregate tables vs materialized views:** acceptable on SQLite; replace with MVs on Neon migration.
- **Modular monolith vs services:** intentional — keep one Worker until a module needs independent scaling; boundaries already drawn (`02` §2).
- **Web Push only (no native push) in Phase 1:** revisit with native apps in Phase 3.
- **Snapshotted macros/targets:** correct for history integrity but means library edits don't backfill — documented, intended.
- **Seed libraries maintenance:** curated lists need periodic updates until OpenFoodFacts integration (Phase 2).

---

## 9. Testing strategy

| Layer | Tooling | Coverage focus |
|---|---|---|
| Unit | Vitest | Overload rule, macro math, tz/date utils, validation (Zod), streak logic — ≥70% on domain |
| Component | Vitest + Testing Library | Set grid, macro rings, wizard, forms |
| Integration | Vitest + Miniflare/workerd | Hono routes against D1/KV/R2/Queue bindings; auth; row-level isolation/IDOR |
| E2E | Playwright | The §8 acceptance flows on mobile + desktop viewports; offline logging; resume-across-devices |
| Security | securityheaders scan, IDOR tests, dependency/SBOM scan, rate-limit tests | Pre-launch gate (`05` §13) |
| Performance | Lighthouse CI, k6/Artillery smoke | TTI budget, API p95, rollup job timing |
| DR | Scripted | D1 Time Travel restore + R2 export restore drill before launch |

CI runs unit + component + integration on every PR; E2E + security + perf on merge to `develop`; full suite + manual approval to `main`.

---

## 10. Definition of Done (per slice)
- Meets its FR + acceptance criteria; types pass; lint clean.
- Unit/integration tests added & green; E2E for user-visible flows.
- Mobile + desktop responsive; a11y check; dark mode.
- Optimistic/offline behavior where applicable; error & empty states.
- Telemetry/logging added; no secrets leaked; row-level authz verified.
- Docs/OpenAPI updated; migration reviewed (forward-only); behind a flag until released.
