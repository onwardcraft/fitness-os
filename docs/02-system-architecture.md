# 02 — System Architecture

**Project:** Fitness OS
**Companion docs:** `01-technology-research.md` (stack rationale), `03-database-design.md`, `04-api-design.md`, `05-security-design.md`

All diagrams are Mermaid (render in GitHub/most IDEs). ASCII fallbacks are included where flow clarity helps.

---

## 1. High-level architecture

```mermaid
flowchart TB
  subgraph Client["Client (Mobile-responsive PWA)"]
    UI["Next.js 15 App Router\nReact + Tailwind + shadcn/ui"]
    TQ["TanStack Query cache"]
    ZU["Zustand (live-workout/UI state)"]
    SW["Service Worker (offline queue)"]
  end

  subgraph CFEdge["Cloudflare Edge"]
    W["Worker: Next (OpenNext) + Hono API"]
    DO["Durable Object:\nLiveWorkoutSession"]
    KV["KV:\nsessions · rate-limit · flags · today-cache"]
    Q["Queues:\nemail · thumbnails · overload · rollups · reminders"]
    CRON["Cron Triggers"]
    AE["Analytics Engine (scale)"]
  end

  subgraph CFData["Cloudflare Data"]
    D1[("D1 — SQLite\nprimary transactional DB")]
    R2[("R2 — private buckets\nprogress photos · exports")]
    IMG["Cloudflare Images\n(resize/thumbnails)"]
  end

  subgraph Ext["External"]
    MAIL["Resend / MailChannels\n(transactional email)"]
    PUSH["Web Push (VAPID)"]
  end

  UI <--> TQ
  UI <--> ZU
  SW -. replays .-> W
  UI -- HTTPS/JSON (Hono RPC) --> W
  UI -- WebSocket (active set ticks) --> DO
  W <--> D1
  W <--> KV
  W <--> R2
  W --> Q
  W --> AE
  DO --> D1
  DO <--> W
  Q --> MAIL
  Q --> PUSH
  Q --> IMG
  CRON --> Q
  CRON --> W
  UI -. presigned PUT .-> R2
  IMG --> R2
```

**Reading it:** one Cloudflare Worker hosts both the rendered Next app and the `/api/*` Hono surface. Stateless reads/writes go Worker→D1. The *active* workout is special: the browser opens a WebSocket to a per-session **Durable Object** that owns the rest-timer and autosaves sets, flushing the canonical record to D1 on completion. Heavy/async work (emails, thumbnails, overload recompute, nightly rollups, reminders) is pushed to **Queues**; **Cron** drives scheduled jobs. Photos upload **browser→R2 directly** via presigned URLs and are resized by Cloudflare Images.

---

## 2. Service / component architecture

```mermaid
flowchart LR
  subgraph WORKER["Worker (single deployable, Phase 1)"]
    direction TB
    NEXT["Next.js render layer\n(RSC, route handlers, middleware)"]
    AUTH["Better Auth\n(session, verify, reset)"]
    subgraph HONO["Hono API /api/*"]
      RAUTH["/auth/*"]
      RWORK["/workouts /sessions /sets"]
      RNUTR["/nutrition /foods /meals"]
      RBODY["/weight /measurements /photos"]
      RHAB["/habits /supplements /water /sleep"]
      RGOAL["/goals"]
      RANA["/analytics /reports"]
      RNOTE["/notifications"]
    end
    OVR["Progressive-overload engine\n(pure functions + queue worker)"]
  end

  NEXT --> AUTH
  NEXT --> HONO
  HONO --> AUTH
  RWORK --> OVR
```

### Logical service boundaries (modular monolith)
Phase 1 ships as **one Worker / one deployable** organized into clear modules. Each module owns its tables and its slice of the Hono router, so any module can later be lifted into its own Worker without a rewrite.

| Module | Owns | Key tables |
|---|---|---|
| **Identity** | auth, profile, settings | `users`, `user_settings`, `sessions`, `verification` |
| **Training** | programs, days, exercises, sessions, logs, overload | `workout_programs`, `workout_days`, `day_exercises`, `exercises`, `workout_sessions`, `exercise_logs`, `set_logs` |
| **Nutrition** | foods, meals, entries, daily nutrition | `food_items`, `meals`, `meal_entries`, `nutrition_daily` |
| **Body** | weight, measurements, photos | `weight_logs`, `body_measurements`, `progress_photos` |
| **Lifestyle** | water, sleep, supplements, habits | `water_logs`, `sleep_logs`, `supplements`, `supplement_logs`, `habit_logs` |
| **Goals** | goal definitions + progress | `goals` |
| **Insights** | analytics rollups, reports | `analytics_daily`, `analytics_weekly` (materialized) |
| **Notifications** | reminders, push subscriptions | `notifications`, `push_subscriptions` |
| **Platform** | audit, queues, cron | `audit_logs` |

---

## 3. Request data flow (generic write — "log a set")

```mermaid
sequenceDiagram
  participant U as Browser
  participant W as Worker (Hono)
  participant A as Better Auth
  participant DO as LiveWorkoutSession (DO)
  participant D1 as D1

  U->>W: POST /api/sessions/{id}/sets (Zod body, cookie)
  W->>A: validate session (KV cache → D1 fallback)
  A-->>W: userId / 401
  W->>DO: forward set tick (idempotency key)
  DO->>DO: update in-memory session + reset timer
  DO->>D1: upsert set_log (batched)
  DO-->>W: ack + current session state
  W-->>U: 200 {set, sessionState} (optimistic UI already applied)
```

The client applies the change **optimistically** (TanStack Query mutation), then reconciles with the server ack. If offline, the Service Worker queues the mutation and replays it on reconnect using the idempotency key so duplicate ticks are ignored.

---

## 4. Authentication flow

```mermaid
sequenceDiagram
  participant U as User
  participant FE as Next UI
  participant W as Worker (Better Auth)
  participant D1 as D1
  participant Q as Queue
  participant M as Email (Resend)

  Note over U,M: Signup + email verification
  U->>FE: name,email,password
  FE->>W: POST /api/auth/sign-up (Zod, rate-limited)
  W->>D1: create user (Argon2id hash), unverified
  W->>Q: enqueue verification email (signed token)
  Q->>M: send verify link
  W-->>FE: 201 (check your email)
  U->>W: GET /api/auth/verify?token=...
  W->>D1: mark verified, consume token
  W-->>U: redirect → profile setup wizard

  Note over U,M: Login + session
  U->>FE: email,password,remember
  FE->>W: POST /api/auth/sign-in
  W->>D1: verify hash, create session row
  W-->>FE: Set-Cookie httpOnly,Secure,SameSite=Lax (+ longer maxAge if remember)
  Note over W: session id cached in KV for fast validation

  Note over U,M: Forgot / reset
  U->>W: POST /api/auth/forgot {email}
  W->>Q: enqueue reset email (single-use, 1h token)
  Q->>M: send reset link
  U->>W: POST /api/auth/reset {token,newPassword}
  W->>D1: rotate password, invalidate other sessions
```

Sessions are **server-side** (row in D1, hot-cached in KV), delivered as an httpOnly cookie — not a JWT in localStorage. Rationale and token strategy in `05-security-design.md`.

---

## 5. Workout tracking flow (the core loop)

ASCII overview:

```
[Dashboard] --"Start today's workout"--> [Create workout_session (status=active)]
      |                                          |
      |                                   open WebSocket to
      |                                   LiveWorkoutSession DO (id = sessionId)
      v                                          |
[Exercise screen] <----- target sets/reps prefilled from day_exercises
   for each exercise:
     for each set row:
        user enters weight + reps  --> tick "completed"
            --> DO records set_log (autosave, debounced)
            --> rest timer starts (DO-owned, survives tab close)
     user adds note ("felt strong today") --> patch exercise_log.notes
      |
      v
[Finish workout] --> DO flushes final state to D1, marks session complete
      |
      v
[Post-workout summary] --> enqueue OverloadRecompute job
      |
      v
Queue worker recomputes per-exercise progression + recommendation
      |
      v
Next time this exercise appears: banner "Increase to 42.5kg"
```

```mermaid
sequenceDiagram
  participant U as User
  participant FE as Workout UI
  participant DO as LiveWorkoutSession
  participant D1 as D1
  participant Q as Queue (overload)

  U->>FE: Start workout (day = Push)
  FE->>DO: open session (sessionId)
  DO->>D1: insert workout_session(status=active) + exercise_logs from template
  loop each set
    U->>FE: weight, reps, ✓complete
    FE->>DO: tick(setIndex, weight, reps)
    DO->>DO: start/reset rest timer
    DO->>D1: upsert set_log (debounced 2s)
  end
  U->>FE: Finish
  FE->>DO: complete()
  DO->>D1: session.status=complete, totals
  DO->>Q: enqueue OverloadRecompute(userId, exerciseIds)
  Q->>D1: write recommendations / progression cache
```

### Why a Durable Object here (and only here)
- **Rest timer correctness:** must keep ticking if the screen sleeps or the user switches apps — a server-owned timer beats a client `setTimeout`.
- **Multi-device:** phone + tablet can attach to the same live session.
- **Write smoothing:** debounced batched writes to D1 instead of one write per keystroke.
Everything outside the active session stays stateless Workers + D1.

---

## 6. Analytics flow (rollup + read)

```mermaid
flowchart LR
  subgraph Write path (raw)
    SL["set_logs / meal_entries / water_logs / weight_logs / sleep_logs / habit_logs"]
  end
  CRON["Cron (nightly @ user-midnight bucket)"] --> RJ["Rollup job (Queue)"]
  SL --> RJ
  RJ --> AD["analytics_daily (materialized)"]
  AD --> AW["analytics_weekly / monthly (materialized)"]
  subgraph Read path
    FE["Dashboard / Reports"] -->|fast read| AD
    FE -->|fast read| AW
    FE -->|live today (not yet rolled up)| LIVE["on-the-fly aggregate of today's raw rows"]
  end
```

**Principle:** never compute yearly charts from raw rows on request. Cron-driven jobs maintain `analytics_daily` / `analytics_weekly` / monthly aggregate tables; dashboards read those in O(1). "Today so far" is the only on-the-fly aggregate (small row count). If aggregate maintenance ever strains D1, raw events also stream to **Analytics Engine** for time-series queries.

### Progressive-overload computation
Triggered after each completed session (event-driven), not on read:
1. Pull last N sessions for each exercise in the finished workout.
2. Compute per-exercise **volume = Σ(weight × reps)** per session, top-set weight, total reps, est. 1RM (Epley: `w × (1 + reps/30)`).
3. Apply the progression rule (see PRD §Progressive Overload): if target reps hit on **all** sets for **2 consecutive** sessions at a given weight → recommend next increment (configurable: +2.5kg compound / +1.25kg isolation).
4. Persist recommendation + progression series to a cache table read by the workout screen.

---

## 7. Photo upload flow (private, direct-to-R2)

```mermaid
sequenceDiagram
  participant U as Browser
  participant W as Worker
  participant R2 as R2 (private)
  participant Q as Queue
  participant IMG as CF Images

  U->>W: POST /api/photos/presign {pose, takenAt}
  W->>W: authz + create progress_photos row (status=pending)
  W-->>U: presigned PUT url (short TTL, content-type pinned)
  U->>R2: PUT image bytes (direct)
  U->>W: POST /api/photos/{id}/complete
  W->>Q: enqueue Thumbnail(photoId)
  Q->>IMG: generate thumb + compare-size variants
  IMG->>R2: store variants
  W->>D1: photo.status=ready, store keys + dims
```

Originals never transit the Worker (saves CPU/egress), buckets are **private**, and reads go through short-lived signed URLs scoped to the owner. Compare view fetches two `ready` photos' variants side by side.

---

## 8. Environments & deployment topology

| Env | Worker | D1 | R2 | KV | Queues | Trigger |
|---|---|---|---|---|---|---|
| **preview** (per PR) | `fitness-os-preview-<sha>` | seeded ephemeral | preview bucket | preview ns | preview | PR open/update |
| **staging** | `fitness-os-staging` | staging DB | staging bucket | staging ns | staging | merge → `develop` |
| **production** | `fitness-os` | prod DB | prod bucket | prod ns | prod | tag/merge → `main` |

Declared via `wrangler.toml` `[env.preview|staging|production]`. No resource is shared across environments. CI/CD pipeline detailed in `01-technology-research.md` §12.

---

## 9. Offline & PWA behavior
- **App shell** cached by the Service Worker (installable PWA, home-screen icon, splash).
- **Read cache:** TanStack Query persisted to IndexedDB → last-known dashboard/workout renders instantly offline.
- **Write queue:** mutations made offline (set ticks, water taps, meal logs) are recorded with idempotency keys and replayed on reconnect.
- **Conflict policy:** last-write-wins per field for personal single-user data; idempotency keys prevent duplicate inserts.

---

## 10. Observability
- **Logs/traces:** Workers `tail` + Logpush to R2; structured JSON logs with request id + user id (hashed).
- **Metrics:** Workers Analytics + (optionally) Analytics Engine custom events (sets logged, sessions completed, reminder deliveries).
- **Errors:** Sentry (edge SDK) for exceptions; alert on error-rate spikes.
- **Uptime:** external check on `/api/health` + Cloudflare Health Checks.
- **SLO targets:** API p95 < 200ms (edge, cached session), dashboard TTI < 2.5s on mid-tier mobile, 99.9% monthly availability.
