# 04 — API Design

**Style:** HTTP/JSON REST under `/api`, implemented with **Hono** + **Zod** validation, exposed to the web client through Hono's **typed RPC client** (tRPC-grade inference, zero codegen). OpenAPI 3.1 generated from the Zod schemas via `@hono/zod-openapi`.

**Why this over plain REST or tRPC:** see `01-technology-research.md` §13. Short version — Hono RPC gives end-to-end types for the TS web app *today*, while the endpoints stay plain REST so a future native/3rd-party client (Phase 3) consumes them without a TS-only barrier.

---

## 1. Conventions

| Concern | Rule |
|---|---|
| Base URL | `/api` (versioned façade `/api/v1` reserved; internal RPC unversioned) |
| Auth | httpOnly session cookie (Better Auth); CSRF token on mutations |
| Content type | `application/json`; photo bytes go direct to R2 via presigned PUT |
| IDs | ULID strings |
| Dates | ISO-8601; `log_date` = `YYYY-MM-DD` in the user's tz |
| Pagination | cursor: `?limit=50&cursor=<ulid>` → `{ data, nextCursor }` |
| Validation | Zod on every body/query/param; 422 on failure with field errors |
| Errors | RFC-9457 problem+json: `{ type, title, status, detail, errors? }` |
| Idempotency | `Idempotency-Key` header honored on set/water/meal writes |
| Rate limits | per-IP + per-user via KV token bucket; 429 with `Retry-After` |

### Standard responses
```jsonc
// success
{ "data": { ... } }                 // single
{ "data": [ ... ], "nextCursor": "01J..." }   // list
// error (problem+json)
{ "type":"https://fitnessos/err/validation", "title":"Invalid body",
  "status":422, "errors": { "weight_kg": "must be >= 0" } }
```

---

## 2. Endpoint map

### Auth (`/api/auth/*` — Better Auth)
| Method | Path | Purpose |
|---|---|---|
| POST | `/auth/sign-up` | name,email,password → create unverified user + send verify |
| POST | `/auth/sign-in` | email,password,remember → session cookie |
| POST | `/auth/sign-out` | invalidate session |
| GET | `/auth/verify?token` | confirm email |
| POST | `/auth/verify/resend` | resend verification |
| POST | `/auth/forgot` | email → reset link |
| POST | `/auth/reset` | token,newPassword |
| GET | `/auth/session` | current user + session |
| POST | `/auth/change-password` | old,new (authed) |

### Profile & settings
| Method | Path | Purpose |
|---|---|---|
| GET | `/me` | user + settings |
| PATCH | `/me` | update profile |
| GET | `/me/settings` | settings |
| PUT | `/me/settings` | full settings (onboarding wizard submit) |
| POST | `/me/export` | enqueue data export → returns job id |
| DELETE | `/me` | soft-delete account (grace period) |

### Exercises & programs
| Method | Path | Purpose |
|---|---|---|
| GET | `/exercises?category=&q=&cursor=` | library + user customs |
| POST | `/exercises` | create custom |
| PATCH | `/exercises/:id` | edit custom |
| DELETE | `/exercises/:id` | soft-delete custom |
| GET | `/programs` | list (active/archived) |
| POST | `/programs` | create |
| GET | `/programs/:id` | program + days + day_exercises |
| PATCH | `/programs/:id` | rename/activate/archive |
| POST | `/programs/:id/duplicate` | clone |
| DELETE | `/programs/:id` | archive/soft-delete |
| POST | `/programs/:id/days` | add day |
| PATCH | `/days/:id` | edit day (name, dow, order) |
| DELETE | `/days/:id` | remove day |
| PUT | `/days/:id/exercises` | set day's exercise list (sets/reps/rest/order) |

### Workout sessions (the core loop)
| Method | Path | Purpose |
|---|---|---|
| GET | `/today` | resolved "today" payload: day, prescribed exercises, last-time numbers, goals progress |
| POST | `/sessions` | start session from `day_id` (or empty) → seeds exercise_logs; opens DO |
| GET | `/sessions/active` | resume an in-progress session |
| GET | `/sessions/:id` | full session w/ exercise_logs + set_logs |
| PATCH | `/sessions/:id` | notes, finish (`status=completed`), abandon |
| POST | `/sessions/:id/sets` | **log/upsert a set** (weight,reps,completed,setIndex) — idempotent, routed via DO |
| PATCH | `/sets/:id` | edit a set |
| DELETE | `/sets/:id` | remove a set |
| PATCH | `/exercise-logs/:id` | exercise note ("Felt strong today") |
| GET | `/sessions?from=&to=&cursor=` | history |
| WS | `/sessions/:id/live` | WebSocket to Durable Object (timer + multi-device sync) |

### Progressive overload
| Method | Path | Purpose |
|---|---|---|
| GET | `/overload/:exerciseId` | progression series (volume, top weight, est1RM) + current recommendation |
| GET | `/overload/recommendations` | all active "increase weight" suggestions |
| POST | `/overload/:exerciseId/recompute` | force recompute (debug/admin) |

### Nutrition
| Method | Path | Purpose |
|---|---|---|
| GET | `/foods?q=&barcode=&cursor=` | search food DB + customs |
| POST | `/foods` | create custom food |
| PATCH | `/foods/:id` | edit custom |
| GET | `/nutrition/day?date=` | meals + entries + daily totals + targets |
| POST | `/meals` | create meal (type, date) |
| POST | `/meals/:id/entries` | add food+quantity → snapshot macros, recompute daily |
| PATCH | `/meal-entries/:id` | edit quantity |
| DELETE | `/meal-entries/:id` | remove |
| DELETE | `/meals/:id` | remove meal |

### Water / Sleep / Supplements / Habits
| Method | Path | Purpose |
|---|---|---|
| GET | `/water/day?date=` | total + entries vs goal |
| POST | `/water` | quick-add `{amount_ml}` (250/500/750/1000) — idempotent |
| DELETE | `/water/:id` | undo |
| GET | `/sleep?from=&to=` | range |
| POST | `/sleep` | log `{bedtime,wakeTime}` → duration computed |
| GET | `/supplements` | definitions + today's taken state |
| POST | `/supplements` | define |
| POST | `/supplements/:id/log` | mark taken `{date,taken}` |
| GET | `/habits/day?date=` | habit checklist + streaks |
| POST | `/habits/toggle` | `{habit_key,date,completed}` |
| GET | `/habits/:key/streak` | current + best streak |

### Body
| Method | Path | Purpose |
|---|---|---|
| GET | `/weight?from=&to=` | series |
| POST | `/weight` | upsert daily `{date,weight_kg,bodyFat?}` |
| GET | `/measurements?from=&to=` | series |
| POST | `/measurements` | upsert daily measurements |
| POST | `/photos/presign` | `{pose,takenOn}` → presigned PUT + photo row |
| POST | `/photos/:id/complete` | mark uploaded → enqueue thumbnail |
| GET | `/photos?from=&to=&pose=` | list (signed read URLs) |
| GET | `/photos/compare?a=&b=` | two photos for before/after |
| DELETE | `/photos/:id` | delete (R2 + row) |

### Goals
| Method | Path | Purpose |
|---|---|---|
| GET | `/goals?status=` | list with computed progress |
| POST | `/goals` | create |
| PATCH | `/goals/:id` | update / mark achieved/paused |
| DELETE | `/goals/:id` | remove |

### Analytics & reports
| Method | Path | Purpose |
|---|---|---|
| GET | `/analytics/summary?period=day|week|month|year&date=` | KPI cards (weight Δ, volume, compliance) |
| GET | `/analytics/weight?period=&from=&to=` | trend series |
| GET | `/analytics/strength?exerciseId=&period=` | strength/volume progression |
| GET | `/analytics/nutrition?period=` | macro compliance series |
| GET | `/analytics/habits?period=` | habit compliance + streak calendar |
| GET | `/reports/weekly?week=` | generated weekly report payload |
| GET | `/reports/monthly?month=` | monthly transformation report |

### Notifications
| Method | Path | Purpose |
|---|---|---|
| GET | `/notifications?cursor=` | in-app list |
| POST | `/notifications/read` | mark read `{ids}` |
| POST | `/push/subscribe` | register Web Push subscription |
| DELETE | `/push/subscribe` | unregister |
| GET | `/me/reminders` | reminder preferences |
| PUT | `/me/reminders` | set reminder schedule (workout/water/supplement/meal) |

### Platform
| Method | Path | Purpose |
|---|---|---|
| GET | `/health` | liveness (no auth) |
| GET | `/jobs/:id` | async job status (export, etc.) |

---

## 3. Representative contracts

### Log a set (idempotent, DO-routed)
```http
POST /api/sessions/01J.../sets
Idempotency-Key: 7c1f-...    Cookie: session=...    X-CSRF-Token: ...
```
```jsonc
// request (Zod: SetUpsert)
{ "exerciseLogId": "01J...", "setIndex": 3, "weightKg": 42.5,
  "reps": 8, "isCompleted": true, "rpe": 8 }
// 200
{ "data": {
    "set": { "id":"01J...", "setIndex":3, "weightKg":42.5, "reps":8, "isCompleted":true },
    "sessionState": { "totalSets":11, "totalVolumeKg":3960, "restTimerSec":90 }
}}
```

### Today payload (dashboard's primary read)
```jsonc
// GET /api/today  →
{ "data": {
  "date": "2026-06-21",
  "workout": {
    "dayName": "Legs + Abs",
    "sessionId": null,
    "exercises": [
      { "exerciseId":"sq", "name":"Back Squat", "targetSets":4, "targetReps":8,
        "lastTime": { "topWeightKg":60, "reps":8, "date":"2026-06-19" },
        "recommendation": { "action":"increase", "toKg":62.5,
          "reason":"Hit 60kg×8 on all sets for 2 sessions" } }
    ]
  },
  "goals": {
    "calories": { "current":1450, "target":2200 },
    "protein":  { "current":120,  "target":160 },
    "carbs":    { "current":180,  "target":220 },
    "fat":      { "current":48,   "target":70 },
    "water":    { "current":2000, "target":4000 },
    "sleep":    { "current":430,  "target":480 },
    "steps":    { "current":3400, "target":10000 }
  },
  "summary": { "weightTrendKg": -0.3, "workoutCompleted": false }
}}
```

### Overload recommendation rule (server logic, documented)
```
Given exercise E and user U:
  sessions = last 3 completed sessions containing E (desc)
  for the most recent weight W where all working sets met target reps:
    consec = count of consecutive recent sessions where
             (every working set used >= W AND reps >= targetReps)
  if consec >= 2:
    increment = E.is_compound ? 2.5kg : 1.25kg
    recommend { action:"increase", fromKg:W, toKg:W+increment,
                reason:`Hit ${W}kg × ${targetReps} on all sets for ${consec} sessions` }
  else if last session missed target reps on 2+ sets:
    recommend { action:"hold", reason:"Consolidate current weight" }
  else:
    recommend { action:"none" }
```

---

## 4. Auth & middleware order (Hono)
```
app.use('*', requestId, secureHeaders, cors(sameOrigin))
app.use('/api/*', rateLimit(KV), sessionLoader(BetterAuth))   // attaches c.var.user
app.use('/api/*', csrfGuard)                                   // mutations only
app.use('/api/(authed)/*', requireUser)                        // 401 if no user
route handlers: zValidator('json'|'query'|'param', schema)
app.onError(problemJson)                                       // RFC-9457
```

## 5. Versioning & evolution
- Internal web↔API is RPC-typed and ships together → no version skew; breaking changes land atomically per deploy.
- A frozen **`/api/v1`** REST surface (same handlers) is published when the Phase-3 native app or integrations arrive; additive changes only, deprecations announced via `Sunset` header.
- OpenAPI spec is committed and diffed in CI to catch accidental breaking changes.
