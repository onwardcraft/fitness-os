# Fitness OS — Architecture & Product Package

A complete, build-ready research + architecture + PRD package for **Fitness OS**, a personal fitness operating system (workouts, progressive overload, nutrition, water, supplements, weight, measurements, progress photos, sleep, habits, goals, analytics, notifications).

Built greenfield, **Cloudflare-first**, GitHub CI/CD, mobile-responsive PWA, production-ready, scaling 1 → thousands of users.

> **Stack note:** the brief contained two conflicting tech directives (Cloudflare-first vs. Next.js/Vercel/Postgres/Prisma/NextAuth). The Cloudflare hard-constraint was treated as authoritative; Next.js/Tailwind/shadcn/Recharts are retained, and Vercel/Postgres/Prisma/NextAuth/S3 are swapped for Cloudflare-native equivalents — each divergence is justified in doc 01.

## The locked stack (Phase 1)
```
Next.js 15 (App Router, OpenNext on Workers) · Tailwind + shadcn/ui · TanStack Query + Zustand
React Hook Form + Zod · Recharts + Tremor · PWA
Hono API (typed RPC, Zod, OpenAPI) · Better Auth · Drizzle ORM
Cloudflare: Workers · D1 · R2 · KV · Durable Objects · Queues · Cron · Analytics Engine
GitHub Actions CI/CD · wrangler · Scale path: Neon Postgres + Hyperdrive
```

## Documents
| # | Doc | What's inside |
|---|---|---|
| 01 | [Technology Research](docs/01-technology-research.md) | Frontend/backend/db/ORM/auth/storage/charts/state/forms evaluations with scoring + recommendations; Cloudflare service map; CI/CD & branch strategy; API-style decision; risks |
| 02 | [System Architecture](docs/02-system-architecture.md) | High-level + service diagrams; data-flow, auth, workout, analytics, photo flows; environments; offline/PWA; observability |
| 03 | [Database Design](docs/03-database-design.md) | Full ERD; complete DDL for all tables; relationships; indexes; constraints; optimization; backup/retention |
| 04 | [API Design](docs/04-api-design.md) | REST-over-Hono-RPC rationale; full endpoint map; contracts; overload rule; middleware; versioning |
| 05 | [Security Design](docs/05-security-design.md) | Session/token strategy; CSRF; rate limiting; validation; encryption; authz; CSP; audit logs; privacy; checklist |
| 06 | [UX Research](docs/06-ux-research.md) | Hevy/Strong/Fitbod/MFP/MacroFactor teardown; flows; screen inventory; nav; components; a11y; dashboard wireframe |
| 07 | [PRD](docs/07-prd.md) | Vision, goals, personas, functional + non-functional requirements, user stories, acceptance criteria, MVP, roadmap |
| 08 | [Development Roadmap](docs/08-development-roadmap.md) | Phase 0–3 plan, sprint breakdown, complexity/effort, risks, tech-debt, testing strategy, DoD |

## How to use this package
1. **Engineering kickoff:** read 01 (why) → 02 (how it fits) → 03/04 (data + API contracts) → 05 (security gates).
2. **Design:** start at 06, then PRD §UX requirements.
3. **Planning:** PRD §MVP (07 §10) is the build contract; execute via 08.
4. **First commit:** Phase 0 in doc 08 (repo, infra bindings, CI/CD, auth shell, design system).

## Primary persona (Phase 1)
Male, 24, 75→70kg goal, recomp; trains 5×/wk (Mon Push / Tue Pull / Wed Legs / Thu Rest / Fri Upper / Sat Legs+Abs / Sun Rest), 5:30 AM. Targets ~160g protein, 4L water, 8h sleep. The app must answer instantly: *what do I do today, am I progressing, did I hit my targets?*
