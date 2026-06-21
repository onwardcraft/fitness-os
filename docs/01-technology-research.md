# 01 — Technology Research & Architecture Evaluation

**Project:** Fitness OS — a personal fitness operating system
**Target infra:** Cloudflare-first, GitHub-driven CI/CD
**Scale target:** 1 → low thousands of users
**Date:** 2026-06-21
**Status:** Recommendation (locked for Phase 1)

---

## 0. How to read this document & the stack conflict

The brief contained **two** technology directives that contradict each other:

| Concern | Prompt A (primary) | Prompt B (template) |
|---|---|---|
| Hosting | Cloudflare (mandated) | Vercel |
| Database | "research best" | PostgreSQL |
| ORM | "research best" | Prisma |
| Auth | "research best" | NextAuth |
| Storage | "research best" | S3 / Cloudinary |

**Decision rule applied:** Prompt A frames Cloudflare hosting as a *hard constraint* ("Hosted primarily on Cloudflare infrastructure") and explicitly asks for a research-driven stack. Prompt B lists Vercel/Postgres/Prisma/NextAuth under a generic "Technical Requirements" block that reads like a default template. **Where they conflict, the Cloudflare hard-constraint wins**, and every divergence is called out below with the trade-off so the decision is reversible by an informed reader.

The honest summary: a Cloudflare-first deployment changes 4 of the 9 component choices versus the naive Vercel stack. None of those changes hurt the product; most *reduce* cost and latency.

---

## 1. Decision summary (the whole stack on one page)

| Layer | Recommendation | Runner-up | Why |
|---|---|---|---|
| **Frontend framework** | **Next.js 15 (App Router)** via `@opennextjs/cloudflare` | TanStack Start | Keeps prompt B's choice, runs on Workers, biggest ecosystem |
| **Backend / API** | **Hono** on Workers (mounted under Next route handlers for app calls) | Next Route Handlers only | Native Workers runtime, end-to-end type-safe RPC, tiny |
| **Database** | **Cloudflare D1** (SQLite) + Drizzle | Neon Postgres (scale path) | Zero-config Cloudflare integration, cheap, scales to thousands |
| **ORM / query** | **Drizzle ORM** | Kysely | Best D1 + edge support, SQL-first, lightweight, typed migrations |
| **Auth** | **Better Auth** (sessions in D1, secrets in KV) | Auth.js v5 | Edge-native, self-hosted data, email/password + verification built in |
| **Object storage** | **Cloudflare R2** | S3 | Zero egress fees, S3-compatible, same-account binding |
| **Charts** | **Recharts** (+ Tremol/Tremor cards for dashboard tiles) | ECharts | React-native API, fits the metric/line/bar needs, easy theming |
| **Server state** | **TanStack Query** | — | Caching, mutations, optimistic updates for offline-ish UX |
| **Client/UI state** | **Zustand** | Redux Toolkit | Tiny, ideal for live-workout session state |
| **Forms** | **React Hook Form + Zod** | Formik | Performance, schema validation shared client↔server |
| **UI kit** | **Tailwind CSS + shadcn/ui** | — | Matches prompt B, copy-in components, full control |
| **Edge primitives** | Workers, Pages/Workers Assets, D1, R2, KV, Durable Objects, Queues, Cron Triggers, Analytics Engine | — | See §11 Cloudflare architecture |

---

## 2. Frontend framework evaluation

Candidates: **Next.js**, **React + Vite (SPA)**, **Remix**, **TanStack Start**.

### Scoring (1–5, higher better)

| Criterion | Next.js 15 | React+Vite | Remix | TanStack Start |
|---|---|---|---|---|
| Cloudflare compatibility | 4 (via OpenNext) | 5 (Vite → Workers/Pages) | 4 (Vite plugin) | 4 (Vite, newer) |
| SSR / streaming | 5 | 1 (CSR only) | 5 | 4 |
| Edge support | 4 | 5 | 4 | 4 |
| Performance (TTFB/JS) | 4 | 4 | 5 | 4 |
| Developer experience | 5 | 4 | 4 | 3 (younger) |
| Ecosystem / hiring | 5 | 4 | 3 | 2 |
| Scalability of codebase | 5 | 3 | 4 | 4 |
| **Total** | **32** | **26** | **29** | **25** |

### Analysis
- **Next.js** is no longer a Vercel-only story. Cloudflare's official `@opennextjs/cloudflare` adapter compiles the App Router (RSC, route handlers, middleware, ISR via Workers Cache/KV) to run on the **Workers runtime**. You keep the world's largest React framework ecosystem, App Router data fetching, and shadcn/ui compatibility, while satisfying the Cloudflare mandate. This is the single biggest reconciliation between prompts A and B.
- **React + Vite (SPA)** is the lightest path onto Cloudflare and would work, but you lose SSR/SEO and have to hand-roll routing, data loading, and code-splitting. For a logged-in app this is defensible, but it pushes more work onto us and weakens first-load on mobile.
- **Remix** (now folding into React Router v7) is excellent on the edge and arguably the cleanest data model. It loses on ecosystem momentum and component-library defaults relative to Next.
- **TanStack Start** is the most exciting "edge-native + type-safe" option and pairs beautifully with TanStack Query/Router, but in 2026 it is still the youngest, with the smallest hiring pool and fewer battle-tested production references for a long-lived app.

### ✅ Recommendation: **Next.js 15 (App Router) deployed to Cloudflare Workers via OpenNext.**
Mobile-responsive PWA, SSR for the marketing/auth shell, RSC + TanStack Query for the app. If OpenNext ever becomes a friction point, **TanStack Start** is the documented fallback because it shares our state/router libraries.

> **Divergence from prompt B:** none on framework — Next.js is retained. Only the *host* changes (Cloudflare, not Vercel).

---

## 3. Backend evaluation

Candidates: **Next.js API Routes**, **Hono**, **Express**, **NestJS**.

| Criterion | Next Route Handlers | Hono | Express | NestJS |
|---|---|---|---|---|
| Workers compatibility | 4 | 5 | 1 (Node-only) | 2 |
| Type safety (e2e) | 3 | 5 (RPC) | 2 | 4 |
| Performance / cold start | 4 | 5 | 2 | 2 |
| Simplicity | 4 | 5 | 4 | 2 (heavy) |
| Middleware ecosystem | 3 | 4 | 5 | 5 |
| **Total** | **18** | **24** | **14** | **15** |

### Analysis
- **Express** assumes a Node server; it does not run natively on Workers (needs polyfills/containers) — disqualified for a Cloudflare-first edge app.
- **NestJS** is powerful for large teams but is Node/decorator-heavy, has slower cold starts, and is overkill for a single-product API. Disqualified for Phase 1.
- **Next Route Handlers** are fine and we will use them for app-adjacent calls (auth callbacks, webhooks). But the App Router request lifecycle is heavier than a dedicated router for high-frequency JSON endpoints (set logging, water taps).
- **Hono** is purpose-built for Workers: ~14kB, runs on the Workers runtime with zero adapters, has first-class `hono/client` RPC giving **end-to-end type inference** without codegen, plus Zod validation middleware. It mounts cleanly either standalone (its own Worker) or inside a Next route handler.

### ✅ Recommendation: **Hono** as the API framework, exposed as `/api/*`.
Phase 1 runs Hono *inside* the Next app (one deployable). If/when the API needs independent scaling, lift the same Hono app into its own Worker with **zero code changes** (this portability is the reason to pick Hono now).

> **Divergence from prompt B:** prompt B said "Next.js API Routes + Node.js." We keep Next route handlers for auth/webhooks but route the hot-path domain API through Hono for type safety and Workers performance.

---

## 4. Database evaluation

Candidates: **Cloudflare D1**, **PostgreSQL (self/managed)**, **Supabase**, **Neon**, **PlanetScale**.

| Criterion | D1 (SQLite) | Postgres | Supabase | Neon | PlanetScale |
|---|---|---|---|---|---|
| Cloudflare integration | 5 (native binding) | 2 | 3 | 4 (Hyperdrive) | 3 |
| Cost at 1–1k users | 5 (free tier huge) | 2 | 3 | 4 | 2 |
| Scalability | 3 (read-heavy ok) | 5 | 5 | 5 | 5 |
| Analytics / aggregation | 3 | 5 | 5 | 5 | 4 |
| Reliability / backups | 4 (Time Travel) | 4 | 4 | 5 | 4 |
| Operational simplicity | 5 | 2 | 4 | 4 | 3 |
| **Total** | **25** | **20** | **24** | **26** | **21** |

### Analysis
The product is **write-light, read-moderate, single-tenant-per-user**. A user generates maybe a few hundred rows/day at peak (sets, meals, water taps). There is no cross-user fan-out, no social graph, no heavy join surface. This profile fits SQLite extremely well.

- **Cloudflare D1** (managed SQLite) binds directly to the Worker (no connection pooling, no cold-connect latency), has a generous free tier, **Time Travel** point-in-time restore (30 days), and read replication. The honest limitation is **analytical** workloads (yearly rollups, percentile charts) and the per-database size ceiling — both mitigated by (a) pre-computed aggregate tables refreshed by Cron, and (b) Cloudflare **Analytics Engine** for high-cardinality time-series if needed. For thousands of users this is comfortably within D1's envelope.
- **Neon** is the best *Postgres* answer on Cloudflare (serverless, scales to zero, reachable via **Hyperdrive** connection pooling). It's the designated **scale-out path**: if analytics or relational complexity outgrows SQLite, we migrate the schema (Drizzle supports both dialects) to Neon with Hyperdrive. Picking Drizzle now keeps this door open.
- **Supabase** bundles Postgres + Auth + Storage + Realtime. It's a great all-in-one, but it pulls the center of gravity *off* Cloudflare (defeating the mandate) and we'd pay for capabilities (Realtime, its own auth) we're getting from Cloudflare primitives.
- **PlanetScale** (Vitess/MySQL) is built for massive horizontal scale we do not need at thousands of users, removed its free tier, and isn't Cloudflare-native.
- **Self-managed Postgres** = ops burden that contradicts the serverless, Cloudflare-first goal.

### ✅ Recommendation: **Cloudflare D1** for all transactional data in Phase 1, with **Drizzle**'s dialect-portability preserving **Neon Postgres + Hyperdrive** as the documented scale-out path. Heavy time-series → **Analytics Engine** + nightly **aggregate tables** (see Database Design doc §Optimization).

> **Divergence from prompt B:** prompt B said PostgreSQL. We start on D1 (SQLite) for native Cloudflare integration and cost, and keep Postgres (Neon) as the explicit migration target. Drizzle makes the switch a config-level change, not a rewrite.

---

## 5. ORM evaluation

Candidates: **Prisma**, **Drizzle**, **Kysely**.

| Criterion | Prisma | Drizzle | Kysely |
|---|---|---|---|
| D1 / edge support | 3 (driver adapters, heavier) | 5 (first-class D1) | 4 |
| Bundle size on Workers | 2 | 5 | 5 |
| Type safety | 5 | 5 | 5 |
| Migrations | 5 | 4 (drizzle-kit) | 3 (bring-your-own) |
| SQL transparency | 2 (abstracted) | 5 | 5 (query builder) |
| DX / schema ergonomics | 5 | 4 | 3 |
| **Total** | **22** | **28** | **25** |

### Analysis
- **Prisma** has the nicest schema DSL but historically a heavy runtime/engine that is awkward on Workers (improving via driver adapters and the Rust-free client, but still larger). Its abstraction also hides SQL we'll want to tune for D1.
- **Kysely** is a superb typed query builder, but you supply your own migration tooling and there's more boilerplate.
- **Drizzle** is the edge-era default: first-class **D1** dialect, tiny Workers footprint, SQL-shaped API (so D1 query tuning is transparent), `drizzle-kit` migrations checked into git, and **the same schema compiles to Postgres** — making the D1→Neon path real.

### ✅ Recommendation: **Drizzle ORM** + `drizzle-kit` migrations.

> **Divergence from prompt B:** prompt B said Prisma. Drizzle is chosen for D1/Workers fit and the dialect portability that protects the Postgres scale path. (If the team later moves to Neon and prefers Prisma's DSL, that's an option *then*, not now.)

---

## 6. Authentication evaluation

Candidates: **Auth.js (NextAuth v5)**, **Clerk**, **Better Auth**, **Supabase Auth**.

| Criterion | Auth.js v5 | Clerk | Better Auth | Supabase Auth |
|---|---|---|---|---|
| Workers/edge runtime | 4 | 4 | 5 | 3 |
| Data ownership (in our D1) | 4 | 1 (hosted) | 5 | 2 (their DB) |
| Email/password + verification | 4 | 5 | 5 | 5 |
| Cost at scale | 5 | 2 (per-MAU) | 5 | 4 |
| Drizzle + D1 adapter | 3 | n/a | 5 | n/a |
| Flexibility / extensibility | 4 | 3 | 5 | 3 |
| **Total** | **24** | **19** | **30** | **22** |

### Analysis
Phase 1 needs: signup, login, **email verification**, forgot/reset password, "remember me," and a profile-setup wizard. No social login is required yet, no org/teams.

- **Clerk** is the best hosted DX but is **per-MAU priced** and keeps user data on Clerk's servers — both poor fits for a cost-sensitive, data-owning, Cloudflare-centric build.
- **Supabase Auth** drags us back toward Supabase's Postgres/GoTrue stack, off Cloudflare.
- **Auth.js v5** runs on the edge and is free, but its D1/Drizzle adapter story and email/password+verification flows require more wiring; it's primarily OAuth-shaped.
- **Better Auth** is the modern, framework-agnostic, **TypeScript-native** library that runs on Workers, stores everything in **our D1 via the Drizzle adapter**, and ships email/password, email verification, password reset, sessions, rate limiting, and 2FA as first-class plugins. We own the data, pay nothing per user, and stay on Cloudflare.

### ✅ Recommendation: **Better Auth** — sessions persisted in D1, signing secrets + rate-limit counters in **KV**, transactional email via **Resend** (or MailChannels/Cloudflare Email Routing) triggered through **Queues**.

> **Divergence from prompt B:** prompt B said NextAuth. Better Auth is chosen for cleaner D1/Workers integration and built-in email-password+verification, while keeping all identity data in our own database.

---

## 7. Object storage evaluation (progress photos)

Candidates: **Cloudflare R2**, **AWS S3**, **Supabase Storage**, **Cloudinary**.

| Criterion | R2 | S3 | Supabase Storage | Cloudinary |
|---|---|---|---|---|
| Cloudflare integration | 5 (Worker binding) | 3 | 3 | 3 |
| Egress cost | 5 (zero) | 2 | 3 | 3 |
| S3 API compatibility | 5 | 5 | 4 | 2 |
| Image transforms | 4 (Images/Transform) | 3 | 3 | 5 |
| Signed/private access | 5 | 5 | 4 | 4 |
| **Total** | **24** | **18** | **17** | **17** |

### Analysis
Progress photos are **private, user-owned, infrequently read** body images — privacy and egress cost dominate. **R2** binds directly to the Worker, charges **zero egress**, is S3-API compatible (so tooling/migration is easy), and pairs with **Cloudflare Images / Image Resizing** for thumbnails and side-by-side compare views. Cloudinary's transform pipeline is richer but unnecessary here and adds cost + a third party holding sensitive photos. S3 works but egress fees and cross-cloud latency are pure downside on a Cloudflare app.

### ✅ Recommendation: **Cloudflare R2** with **presigned upload URLs** (direct browser→R2), private buckets, and Cloudflare Images for resizing/thumbnails.

> **Divergence from prompt B:** prompt B said S3 or Cloudinary. R2 is chosen for zero egress, native binding, and keeping sensitive photos inside the Cloudflare trust boundary.

---

## 8. Analytics / charting evaluation

Candidates: **Recharts**, **Tremor**, **Chart.js**, **ECharts**.

| Criterion | Recharts | Tremor | Chart.js | ECharts |
|---|---|---|---|---|
| React-native API | 5 | 5 | 3 (wrapper) | 3 (wrapper) |
| Dashboard speed (prebuilt) | 3 | 5 | 2 | 3 |
| Customizability | 4 | 3 | 4 | 5 |
| Bundle size | 4 | 4 | 4 | 2 (large) |
| Chart types needed (line/bar/area) | 5 | 5 | 5 | 5 |
| Theming with Tailwind/shadcn | 4 | 5 | 3 | 3 |
| **Total** | **25** | **27** | **21** | **21** |

### Analysis
Our charts are deliberately modest: weight trend (line), volume/strength progression (line/area), nutrition macros (stacked bar / radial), habit streaks (calendar heatmap), water (bar). We do **not** need ECharts' heavy 3D/geo arsenal (and its bundle hurts mobile). **Recharts** gives full control with a React-idiomatic API and themes cleanly with our tokens. **Tremor** is faster for *dashboard tiles* (KPI cards, spark areas) and is built on Recharts-style primitives + Tailwind — so the two compose.

### ✅ Recommendation: **Recharts** as the charting workhorse, **Tremor** components for dashboard KPI tiles/cards. (One shared theme module so both match shadcn tokens.)

> Consistent with prompt B (which named Recharts).

---

## 9. State management evaluation

Candidates: **Zustand**, **Redux Toolkit**, **TanStack Query**, **React Query** (= TanStack Query).

The key insight: **server state and client state are different problems.** Don't pick one tool for both.

| Need | Tool | Why |
|---|---|---|
| Server cache, fetching, mutations, optimistic UI, retries | **TanStack Query** | Purpose-built; gives optimistic set-logging and offline-tolerant UX |
| Ephemeral UI/session state (active workout, rest timer, unsaved set rows, wizard step) | **Zustand** | Tiny, no boilerplate, perfect for the live-workout reducer |
| Global app store with heavy middleware/time-travel | Redux Toolkit | Overkill here; more boilerplate than the app warrants |

### ✅ Recommendation: **TanStack Query for all server state + Zustand for the live-workout/UI state.** Skip Redux Toolkit. (Note: "React Query" and "TanStack Query" are the same library renamed — not two options.)

---

## 10. Form management evaluation

Candidates: **React Hook Form**, **Formik**.

| Criterion | React Hook Form | Formik |
|---|---|---|
| Performance (uncontrolled) | 5 | 3 (re-render heavy) |
| Bundle size | 5 | 3 |
| Zod/schema validation | 5 (`@hookform/resolvers`) | 4 |
| Maintenance momentum | 5 | 2 (slower) |
| **Total** | **20** | **12** |

### ✅ Recommendation: **React Hook Form + Zod** (via `@hookform/resolvers/zod`). The Zod schemas are **shared with the Hono API** so client and server validate against one source of truth.

---

## 11. Cloudflare architecture — which services and why

Deployment topology: **GitHub → Cloudflare (Workers Builds / CI) → Workers runtime.**

| Service | Used? | Role in Fitness OS |
|---|---|---|
| **Workers** | ✅ core | Runs the Next (OpenNext) app + Hono API at the edge |
| **Workers Assets / Pages** | ✅ | Serves static assets, the PWA shell, images |
| **D1** | ✅ core | Primary transactional database (all domain tables) |
| **R2** | ✅ | Progress photos (private), data export files |
| **KV** | ✅ | Session lookup cache, rate-limit counters, auth secrets, feature flags, "today's plan" cache |
| **Durable Objects** | ✅ | **Live workout session** coordinator (rest timer, multi-device sync of the active session, set-by-set autosave); one DO instance per active session |
| **Queues** | ✅ | Async jobs: send verification/reset emails, generate photo thumbnails, recompute progressive-overload recommendations, nightly analytics rollups, push/email reminders |
| **Cron Triggers** | ✅ | Scheduled: nightly aggregate tables, streak rollover at user-midnight, reminder dispatch (workout time, water, supplements), weekly report generation |
| **Analytics Engine** | ✅ (optional, scale) | High-cardinality time-series if D1 aggregate tables become a bottleneck |
| **Workers AI** | 🔶 later | Phase 3: natural-language meal parsing, form-note summarization |
| **Hyperdrive** | 🔶 scale path | Pooled connection to **Neon Postgres** if/when we migrate off D1 |

### Why Durable Objects for the live workout
The workout-logging screen is the product's heart and is uniquely **stateful + real-time + multi-device** (phone in pocket, watch/tablet on bench). A Durable Object gives a single-threaded, strongly-consistent, low-latency home for the *active* session: it holds the rest-timer, accepts set ticks over WebSocket/HTTP, autosaves to D1, and lets a second device attach to the same live session. When the session ends, the DO flushes the canonical record to D1 and is reclaimed. This is exactly the workload DOs exist for, and it avoids hammering D1 with per-keystroke writes.

### Why Queues + Cron rather than synchronous work
Emails, thumbnailing, overload recomputation, and reminders must never block a user request. Queues decouple them; Cron drives the scheduled rollups and notifications. Both are native, so there's no external job runner.

---

## 12. GitHub → Cloudflare CI/CD & branch strategy

### Branch strategy (trunk-based, lightweight)
- `main` — always deployable → **production** Worker.
- `develop` — integration → **staging** Worker (separate D1, R2, KV namespaces).
- `feature/*` — short-lived; each PR gets a **Cloudflare preview deployment** (Workers preview URL) with an ephemeral/seeded preview D1.
- Tags `v*` — immutable production releases.

### Pipeline (GitHub Actions)
1. **CI on every PR:** install → typecheck (`tsc`) → lint (Biome/ESLint) → unit tests (Vitest) → `drizzle-kit` migration dry-run/check → build (OpenNext) → **preview deploy** via `wrangler deploy --env preview`.
2. **Merge to `develop`:** run integration tests against staging bindings → apply D1 migrations to staging (`wrangler d1 migrations apply`) → deploy staging.
3. **Merge/tag to `main`:** require green checks + manual approval gate → apply D1 migrations to prod (forward-only, reviewed) → deploy prod → run smoke tests → notify.
4. **Secrets** via GitHub OIDC → Cloudflare API token (no long-lived keys in CI); app secrets via `wrangler secret`.
5. **Rollback:** `wrangler rollback` (instant Worker version revert) + D1 **Time Travel** for data.

### Environment isolation
Three fully separate Cloudflare resource sets (prod / staging / preview): distinct D1 databases, R2 buckets, KV namespaces, and Queues — declared in `wrangler.toml` `[env.*]` blocks. No shared state across environments.

---

## 13. API style: REST vs tRPC vs Hono RPC

| Option | Type safety | Cloudflare/Workers fit | Public/mobile-client friendliness | Verdict |
|---|---|---|---|---|
| Plain REST | Manual (OpenAPI) | Good | Best (any client) | Fallback for any future public API |
| tRPC | Excellent | Good | Poor for non-TS clients | Strong if web-only |
| **Hono RPC** | Excellent (inferred) | **Best** | Good (still HTTP/JSON) | ✅ Chosen |

### ✅ Recommendation: **Hono with typed RPC client** (`hono/client`) for the web app — end-to-end types with **no codegen**, validated by shared **Zod** schemas — while the routes remain **plain HTTP/JSON under `/api/*`**. This gives us tRPC-grade DX *and* clean REST semantics, so a future native mobile app (Phase 3) can consume the same endpoints without a TS-only RPC barrier. Document the surface with an OpenAPI spec generated from the Zod schemas (`@hono/zod-openapi`).

Full endpoint map is in `04-api-design.md`.

---

## 14. Risks, assumptions & mitigations (research-level)

| Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|
| OpenNext adapter quirks vs raw Next-on-Vercel | Med | Med | Pin versions; keep app inside framework conventions; TanStack Start as fallback |
| D1 analytical limits at scale | Med | Med | Aggregate tables + Cron; Analytics Engine; Neon scale path preserved via Drizzle |
| D1 per-DB size / single-region writes | Low (at thousands) | Med | Read replication; archive cold data; Neon migration if exceeded |
| Better Auth maturity vs Auth.js | Low | Med | Active project, owns data in our DB; could swap to Auth.js v5 without data loss |
| Durable Objects added complexity | Med | Low | DO scoped *only* to active session; everything else is stateless Workers |
| Vendor concentration on Cloudflare | Med | Med | S3-compatible R2, dialect-portable Drizzle, standard HTTP API → exit ramps exist |

### Assumptions
- Single-user-centric data (no social/multiplayer) in Phases 1–2.
- Web-first, mobile-responsive PWA now; native app deferred to Phase 3.
- Email is the only Phase-1 auth factor; OAuth/2FA are Phase 2+.
- "Thousands of users," not millions — sizing all choices to that envelope.

---

## 15. Final locked stack (Phase 1)

```
Frontend   Next.js 15 (App Router) + TypeScript + Tailwind + shadcn/ui
           TanStack Query (server state) + Zustand (UI/session state)
           React Hook Form + Zod • Recharts + Tremor • PWA
API        Hono on Workers (typed RPC, Zod validation, OpenAPI)
Auth       Better Auth (email/password, verification, reset) — data in D1
Data       Cloudflare D1 (SQLite) + Drizzle ORM + drizzle-kit migrations
Storage    Cloudflare R2 (private) + Cloudflare Images
Edge       Workers • Workers Assets • KV • Durable Objects • Queues • Cron • Analytics Engine
Email      Resend (or MailChannels) via Queues
Host       Cloudflare (OpenNext) • GitHub Actions CI/CD • wrangler
Scale path Drizzle → Neon Postgres + Hyperdrive; Analytics Engine for time-series
```

This stack satisfies the Cloudflare mandate, keeps Next.js/Tailwind/shadcn/Recharts from prompt B, and trades Vercel/Postgres/Prisma/NextAuth/S3 for their Cloudflare-native equivalents — each swap reducing cost or latency, none reducing capability.
