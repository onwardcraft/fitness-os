# 11 — Execution Plans (per feature)

Each plan: **Objective · User stories · Data model · API · Client · Logic · Dependencies · Acceptance · Effort**.
Effort in story points `[n]` (Fibonacci) + rough calendar days for 1–2 engineers. Status: ✅ done · 🔨 partial · 🆕 new.
Sequencing in `09-master-prd-v2.md §9`. Conventions inherit `03/04/05`.

---

## §1 — Brand & theme rollout 🔨 `[8]` ~3–4 days
**Objective:** ship the "Momentum" design system across the app.
**Tasks**
- ✅ Dark palette tokens in `theme.ts`; dark-text-on-fill contrast fix.
- 🆕 Wire fonts: add `@expo-google-fonts/sora` + `inter`, load in `_layout.tsx` (`useFonts`), set default `Text` family via a `Txt` wrapper or theme provider.
- 🆕 Add components: `ScoreRing` (animated, `gradients.score` via `expo-linear-gradient` + `react-native-svg`), `SegmentedControl`, `Sheet`, `Badge`, `StatTile`, `EmptyState`, `Skeleton`.
- 🆕 Light theme + OS-preference switch (`useColorScheme`), expose `useTheme()`.
- 🆕 Replace any literal hex in screens with tokens; haptics + reduced-motion.
**Deps:** `expo-linear-gradient`, `react-native-svg`, `expo-haptics`, expo-google-fonts.
**Acceptance:** all screens use tokens; Sora/Inter render web+native; score ring animates with gradient; light mode passes AA; reduced-motion respected.

---

## §2 — Exercise media library 🆕 `[13]` ~5 days · **P0**
**Objective:** every exercise has a demo image/video, muscle tags, equipment, instructions.
**Data model:** extend `exercises`: `image_key`, `video_url`, `secondary_muscles`(JSON), `equipment_id`, `mechanic`(compound/isolation), `difficulty`, `force`(push/pull/static), `model`(m/f). New `muscles` lookup (key,name,group,icon).
**Ingest:** import open dataset **`free-exercise-db`** (~870 exercises, images, public domain) → script maps to our schema, uploads images to **R2** (served via Cloudflare Images), seeds D1. Dedupe against existing seed by name.
**API:** `GET /api/exercises?muscle=&equipment=&q=&cursor=` (paginated); `GET /api/exercises/:id` (full detail + media URLs); favorites `POST/DELETE /api/exercises/:id/favorite`.
**Client:** `ExerciseCard` (thumbnail + muscle icon), Exercise Detail screen (media player, instructions, target muscles, history link), search + filters, favorites star.
**Logic:** image lazy-load + offline cache; signed/cached CDN URLs.
**Acceptance:** ≥300 exercises with image + primary/secondary muscle tags searchable & filterable; detail shows media + instructions; offline-cached; lists virtualized.
**Risk:** dataset licensing/image quality — verify license; fallback to muscle-icon placeholder when no image.

---

## §3 — Equipment-aware plans 🆕 `[13]` ~5 days · **P0**
**Objective:** plans only use equipment the user has.
**Data model:** `equipment`(id,name,category,image_key); `user_equipment`(user_id,equipment_id,available); add `location`(commercial/small/home/bodyweight) to `user_settings`.
**API:** `GET /api/equipment` (catalog grouped); `GET/PUT /api/me/equipment`; plan generation reads it.
**Client:** onboarding steps — "Where do you work out?" (4 presets pre-check equipment sets) + editable equipment checklist with images + "Select all" per group; Settings → Equipment editor.
**Logic:** preset → default equipment set; plan/template generator + swap filter to `WHERE exercise.equipment_id IN user_equipment`; "Bodyweight" path yields a valid no-equipment plan; degrade gracefully if a template slot has no allowed exercise (substitute same-muscle bodyweight move).
**Acceptance:** onboarding captures location + equipment; generated plans contain only allowed-equipment exercises; bodyweight produces a complete plan; editing equipment re-validates active program (flag exercises now unavailable → prompt swap).
**Effort note:** depends on §2 (equipment + muscle tags on exercises).

---

## §4 — Exercise swap (⇄) 🆕 `[8]` ~3 days · **P1**
**Objective:** one-tap replace any prescribed/loaded exercise with an equipment-valid alternative for the same primary muscle.
**Data model:** optional `exercise_alternatives`(exercise_id, alt_id, rank) precomputed by muscle+pattern; else compute on the fly. `day_exercises`/`exercise_logs` already reference `exercise_id` — swap updates the row; store `user_exercise_prefs`(user_id, slot_key, chosen_exercise_id) to remember.
**API:** `GET /api/exercises/:id/alternatives?equipment=…`; `PATCH /api/day-exercises/:id {exerciseId}`; `PATCH /api/exercise-logs/:id {exerciseId}` (mid-session swap).
**Client:** ⇄ button on exercise card → bottom-sheet list of alternatives (media + muscle match badge), filtered by equipment; "use once" vs "always for this slot".
**Logic:** rank alternatives by same primary muscle → same mechanic/equipment class → popularity; exclude current.
**Acceptance:** ⇄ shows valid same-muscle, equipment-allowed alternatives; selecting updates session/day; "always" persists; progressive-overload history keyed to the new exercise.

---

## §5 — Editable daily routine + reminders 🆕 `[8]` ~3 days · **P0/P1**
**Objective:** users fully customize the timeline; get reminders.
**Data model:** `routine_items` already has time/title/type/emoji/meta/order/active; add `reminder_time`, `enabled`. Reminders via `notifications` + Cron→Queue (`02 §11`).
**API:** `GET /api/routine`; `POST /api/routine` (add); `PATCH /api/routine/:id` (edit/reorder/toggle); `DELETE /api/routine/:id`; `PUT /api/me/reminders`.
**Client:** Routine editor (add/edit/reorder via drag, time picker, type+emoji picker, link to water amount/supplement/meal target); per-item reminder toggle.
**Logic:** reorder updates `order_index`; reminders scheduled by Cron at user-tz time → Web Push / Expo Notifications; checking water item still auto-logs water (✅).
**Acceptance:** add/edit/reorder/delete reflected on Today and in score denominator; reminders fire at the set local time on web + native.

---

## §6 — Body measurements + progress photos 🆕 `[13]` ~5 days · **P0/P1**
**Objective:** measurements UI + private before/after photos.
**Data model:** `body_measurements` (✅ in `03`); `progress_photos` (✅ schema) — private R2.
**API:** `POST/GET /api/measurements`; photos: `POST /api/photos/presign`, `POST /api/photos/:id/complete`, `GET /api/photos?pose=`, `GET /api/photos/compare?a=&b=`, `DELETE` (per `04`).
**Client:** Measurements screen (six+ inputs, bar viz, "since last" delta pills); Photos gallery by date/pose, capture/upload, before/after compare slider.
**Logic:** direct-to-R2 upload (originals never touch Worker), thumbnail via Queue+Cloudflare Images, private signed reads; delta = latest − previous.
**Acceptance:** log all six measurements → current + delta + chart; upload front/side/back privately; compare two photos side-by-side via short-lived signed URLs; delete purges R2.
**Privacy:** photos never public; see `05 §6`.

---

## §7 — PR graphs + activity analytics 🆕 `[8]` ~3 days · **P1**
**Objective:** per-exercise progression charts + activity rollups.
**Data model:** reuse `set_logs` + `overload_state`; add `tracked_exercises`(user_id, exercise_id) for the "Track Exercise" picker; weekly rollups in `analytics_weekly` (✅ schema).
**API:** `GET /api/overload/:exerciseId` (✅ history+rec); `GET /api/analytics/activity?period=` (workouts, hours, total volume); `GET /api/analytics/strength?exerciseId=&period=`.
**Client:** Progress→Activity: SegmentedControl 1W/1M/6M/1Y/All; StatTiles (workouts, hours, volume); per-exercise line chart with **PR markers** + max badge ("Track Exercise" +). Use data-viz palette.
**Logic:** PR = new max top-set weight or est-1RM; mark on chart; Cron maintains weekly rollups.
**Acceptance:** track an exercise → chart with PR markers + current max; activity stats correct per period in user tz.

---

## §8 — Streaks, achievements, nightly recap 🆕 `[13]` ~5 days · **P1**
**Objective:** the single-player game layer.
**Data model:** `streaks`(user_id, habit_key, current, best, last_date, freezes); `achievements`(key,name,icon,criteria,tier) + `user_achievements`(user_id, key, earned_at); `daily_scores` (✅) → drive XP/level.
**API:** `GET /api/streaks`; `GET /api/achievements` (earned + locked w/ progress); `GET /api/recap?date=` (score, deltas vs yesterday, streaks, new achievements).
**Client:** streak chips + calendar heatmap on Today; Achievements grid (earned/locked, share); nightly recap sheet (auto on first open after midnight, or push at night).
**Logic:** Cron at user-midnight finalizes the day → update streaks (reset/extend, optional freeze), evaluate achievement criteria, compute XP; "green day" = score ≥80%. Achievement examples: first workout, 7-day streak, 100kg bench, 10 green days, first PR.
**Acceptance:** streaks extend/reset correctly across tz/DST; achievements unlock on criteria; recap shows score + day-over-day delta + any new badges.

---

## §9 — Share & virality 🆕 `[13]` ~5 days · **P1** (user priority)
**Objective:** make every win a beautiful, one-tap share to **WhatsApp / Instagram / X / Stories**, driving organic growth.
**Why:** shareable artifacts are the proven viral engine (Strava kudos/GPS art); referred users do ~45% more workouts. ([StriveCloud](https://www.strivecloud.io/blog/app-engagement-strava), [GrowSurf](https://growsurf.com/examples/fitness-app-referral-programs/))
**Data model:** `share_events`(user_id, type, ref_id, channel, created_at) for analytics; `referrals`(inviter_id, code, invitee_id, status, reward_state); add `referral_code` to users.
**API:**
- `POST /api/share/card {type, refId}` → renders a branded image (PR / green-day / streak / workout / before-after), returns a public, cache-busted image URL (OG-ready) + prefilled caption + deep link.
- `GET /api/share/:token` → public OG landing page (image + "Get the app" CTA + attribution) for link unfurls.
- `GET /api/me/referral` → code + link + stats; `POST /api/referral/redeem {code}`.
**Card rendering:** server-side in a Worker using **Satori/`@vercel/og`-style** or `resvg`/canvas → PNG to R2 (cached). Templates per `10 §8`. Include subtle handle/QR for attribution.
**Client:** "Share" affordance on PR, finished workout, green-day recap, streak milestone, photo compare → share-sheet (`expo-sharing` / web `navigator.share`) with **WhatsApp** first-class (wa.me deep link with caption+link), IG Stories (image), X, copy-link, save-image.
**Referral (challenge-based, not just bonus):** "Invite a gym bro → both get [reward] when you each train 3× in 7 days." Deep-link install attribution → `referrals`.
**Logic:** captions templated + editable; deep links via `expo-linking` + universal links; OG tags on landing for rich unfurls; track `share_events` + referral funnel.
**Acceptance:** from a PR/green-day, one tap produces a branded card and opens the OS share sheet with WhatsApp; shared link unfurls with the image + install CTA; referral code attributes new signups; challenge reward unlocks on completion.
**Risk:** server image rendering on Workers — validate Satori/resvg in workerd; fallback to client `react-native-view-shot` capture of an on-screen card.

---

## §10 — Friends & accountability ("Gym Bro") 🆕 `[21]` ~8–10 days · **P1** (user priority)
**Objective:** invite friends, train *together* toward shared goals, keep each other accountable. (Social accountability ↑ streak length ~34%, ↓ churn. [Trophy](https://trophy.so/blog/strava-gamification-case-study))
**Data model:**
- `friendships`(user_id, friend_id, status[pending/accepted/blocked], created_at).
- `invites`(code, inviter_id, channel, accepted_by, created_at).
- `squads`(id, name, owner_id, type[duo/squad], created_at) + `squad_members`(squad_id, user_id, role).
- `shared_goals`(id, squad_id, kind[workouts_per_week/green_days/total_volume/weight_change], target, period, start, end) + `shared_goal_progress`(goal_id, user_id, value).
- `nudges`(from_id, to_id, kind[cheer/poke/challenge], ref, created_at).
- `activity_events`(user_id, type, summary, created_at) for a friends activity feed.
**API:**
- Invites: `POST /api/invites` (→ code + WhatsApp link), `POST /api/invites/accept {code}`.
- Friends: `GET /api/friends`, `POST /api/friends/request {userId}`, `POST /api/friends/accept`, `DELETE /api/friends/:id`.
- Squads: `POST /api/squads`, `POST /api/squads/:id/join`, `GET /api/squads/:id` (members + progress), `POST /api/squads/:id/goals`.
- Accountability: `POST /api/nudges {toId, kind}`; `GET /api/feed/friends` (friends' workouts/PRs/green-days); friends leaderboard `GET /api/leaderboard?scope=friends|squad|global&period=week`.
**Client:**
- **Invite a gym bro** (Today + Profile) → WhatsApp-first invite link (ties into §9 referral).
- **Friends** list (status, streak, today's score), add/accept.
- **Squad/Duo** screen: members, **shared goal** progress bars per member, group streak, chat-lite nudges (cheer 👏 / poke / challenge).
- **Friends leaderboard** (weekly score/volume/consistency), opt-in.
- Friends **activity feed** (lightweight): "Ritik finished Push 💪", "Aisha hit a squat PR 🔥" with one-tap Kudos.
**Logic:** shared-goal progress aggregates each member's relevant metric over the period; group "green week" when all hit target; nudges → push notification; privacy controls (who can see your activity); leaderboards read `weekly_scores` (from §8) scoped to friends/squad.
**Acceptance:** invite via WhatsApp → friend installs & links (attributed); create a duo with a "3 workouts this week" shared goal → both members' progress shows live; send a nudge → recipient gets a push; friends leaderboard ranks correctly weekly; all social data is opt-in and privacy-scoped.
**Phasing:** A) invites + friends + friends leaderboard `[8]`; B) squads + shared goals + nudges `[8]`; C) activity feed + kudos `[5]`.

---

## §11 — Coach AI chat 🆕 `[13]` ~5 days · **P1**
**Objective:** conversational onboarding option + "ask your coach" grounded in the user's plan/data.
**Provider:** Cloudflare **Workers AI** (`env.AI`, free tier, in-platform) behind a `callAI()` seam (swap Gemini/Claude later). Degrade to deterministic logic if unavailable. (Do **not** use third-party key-proxy repos for health data.)
**API:** `POST /api/coach/chat {messages}` (streamed) with system prompt = user profile + plan + recent stats + tool schema; `POST /api/coach/onboard` (NL → structured plan via the same generator as `/api/onboarding/plan`).
**Client:** Coach tab — chat UI (markdown, suggestion chips: "swap an exercise", "I'm sore", "am I progressing?"), streaming; onboarding "prefer to chat?" entry.
**Logic:** tool-calls map to real actions (swap exercise, adjust targets, reschedule) gated by confirmation; never invents data — reads from DB.
**Acceptance:** coach answers using the user's real numbers; can propose+apply a plan change on confirm; falls back gracefully with no key.

---

## §12 — Monetization (Premium) 🆕 `[13]` ~5 days · **P2**
**Objective:** sustainable revenue without GYMVERSE's over-gating.
**Free:** daily OS, logging, one active plan, basic progress. **Premium:** AI coach, full plan/exercise library, advanced analytics, unlimited tracked exercises, squads/leaderboard cosmetics, before/after exports.
**Data model:** `subscriptions`(user_id, tier, status, provider[stripe/revenuecat], renews_at, trial_end).
**Billing:** web → **Stripe**; iOS/Android → **RevenueCat** (StoreKit/Play). 7-day trial.
**API:** `GET /api/me/subscription`; webhooks `POST /api/webhooks/{stripe,revenuecat}`; feature-gate middleware.
**Acceptance:** trial→paid works on web + native; entitlements enforced server-side; daily OS stays free (protects North Star).

---

## Cross-cutting build order (recommended)
1. **§1 brand rollout** (fonts + ScoreRing + components) — makes everything feel premium now.
2. **§2 media → §3 equipment → §4 swap** (training-content parity; in this order due to deps).
3. **§5 routine editor + §6 measurements/photos** (rounding out the daily OS + body).
4. **§8 streaks/achievements → §9 share/virality → §10 friends/accountability** (the growth engine — sequence matters: game artifacts before sharing them, sharing before squads).
5. **§7 PR graphs/analytics** (parallelizable).
6. **§11 Coach AI**, then **§12 monetization**.

Estimates assume 1–2 engineers; total Phase-A→B ≈ 8–11 weeks. Risks/tech-debt per `08-development-roadmap.md`.
