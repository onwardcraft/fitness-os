# Running Fitness OS

A pnpm-free **npm-workspaces** monorepo:

```
fitness-os/
├── packages/core   # shared TS: validation (zod), progressive-overload engine, macro math, dates
├── apps/api        # Hono + Drizzle + Cloudflare D1  (the backend, deploys to Cloudflare Workers)
└── apps/app        # Expo Router universal app — runs on web (desktop PWA), iOS, Android
```

One backend, one UI codebase for all platforms (Path C). Auth is **bearer-token** (works identically on web + native).

---

## 1. Prerequisites
- Node 20+ (tested on 25), npm 10+
- A Cloudflare account (only for deploying; local dev needs nothing)

## 2. First-time setup
```bash
cd fitness-os
npm install

# create + migrate + seed the LOCAL D1 database
cd apps/api
npx drizzle-kit generate                                   # already committed; safe to re-run
npx wrangler d1 migrations apply fitness_os_db --local
npx wrangler d1 execute fitness_os_db --local --file=./src/db/seed.sql
```

## 3. Run it locally (two terminals)

**Terminal A — backend** (http://localhost:8788):
```bash
cd apps/api
npx wrangler dev --port 8788 --local
```

**Terminal B — app** (http://localhost:8081):
```bash
cd apps/app
npm run web
```

Open **http://localhost:8081**, click **Sign up**, and you're in. A starter
Push/Pull/Legs/Upper/Legs+Abs program and the food/exercise libraries are
seeded automatically for every new account.

> The app reads the API URL from `apps/app/.env` (`EXPO_PUBLIC_API_URL=http://localhost:8788`).

## 4. "Native on desktop"
In Chrome/Edge at http://localhost:8081, click the **Install** icon in the address
bar → Fitness OS installs as a standalone desktop app (its own window, dock/taskbar
icon). That's the PWA path. For a true signed `.app`/`.exe` later, wrap the same web
build with **Tauri** or **Electron** — no code changes needed.

For the phone apps: `npm run ios` / `npm run android` (same codebase, Path C).

---

## 5. Deploy to Cloudflare (from GitHub)

### One-time Cloudflare provisioning
```bash
cd apps/api
npx wrangler login
npx wrangler d1 create fitness_os_db        # copy the printed database_id
# paste it into apps/api/wrangler.toml -> [[d1_databases]].database_id
npx wrangler d1 migrations apply fitness_os_db --remote
npx wrangler d1 execute fitness_os_db --remote --file=./src/db/seed.sql
npx wrangler deploy                          # prints the API URL, e.g. https://fitness-os-api.<you>.workers.dev
```

### Push to GitHub + auto-deploy
```bash
# from repo root (git already initialized)
git remote add origin git@github.com:<you>/fitness-os.git
git push -u origin main
```
In the GitHub repo settings add:
- **Secrets:** `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`
- **Variable:** `EXPO_PUBLIC_API_URL` = your deployed API URL

Then every push to `main` runs `.github/workflows/deploy.yml`:
1. applies D1 migrations (remote),
2. deploys the API Worker,
3. exports the web app and deploys it to **Cloudflare Pages** (`fitness-os`).

PRs and pushes to `develop` run `.github/workflows/ci.yml` (typecheck, migration-drift
check, API dry-run build, web export).

---

## 6. What works today (MVP v0.1)
- Email/password signup + login (bearer-token sessions)
- Auto-seeded starter program + exercise/food libraries
- **Today** dashboard: today's workout, goal bars (calories/protein/water), quick water, log weight, start any session
- **Active workout logging**: set grid (kg/reps/✓), per-exercise notes, finish → totals
- **Progressive-overload engine**: "Hit 40kg × 8 for 2 sessions → increase to 42.5kg" (verified)
- **Nutrition**: search foods, log to meals, macro totals vs targets
- **Progress**: weight trend + history

## 7. Known shortcuts (documented tech debt → see docs/08)
- Auth is PBKDF2 + simple sessions (production: swap to Better Auth + Argon2id, email verification).
- Live workout uses plain REST autosave (production: the Durable Object in docs/02 for rest-timer + multi-device).
- The app talks to the API directly rather than importing `packages/core` through Metro (kept the universal build simple). Server-side logic already uses `core`.
- No offline queue / push notifications / progress photos yet (Phase-1 backlog in docs/07–08).
