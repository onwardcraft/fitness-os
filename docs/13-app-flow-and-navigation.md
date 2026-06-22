# 13 · App Flow & Navigation Map

The complete navigation for Fitness OS — every screen, every branch, and where each choice takes the user. Screens map 1:1 to `design-explorations/bold-v3-all-screens.html`. Built on **Expo Router** (file-based routes; same tree on web + iOS + Android).

---

## 0. Top-level routing (app entry)

```mermaid
flowchart TD
  L[App launch] --> S{Valid session token?}
  S -- no --> W[Welcome]
  S -- yes --> O{Onboarding complete?}
  O -- no --> ONB[Resume onboarding]
  O -- yes --> T[(Today — main app)]
  W --> SU[Sign up]
  W --> LI[Log in]
  LI --> O
  SU --> ONB
  LI -. forgot .-> FP[Forgot password] --> LI
```

- **Persisted state** decides the entry screen — no token → `Welcome`; token but `onboardingComplete=false` → resume at the last onboarding step; fully set up → `Today`.
- Auth lives in a route group `(auth)`; the app shell lives in `(app)` behind a guard.

---

## 1. Onboarding flow — **the branching core**

This is where "different options send the app different ways." The location choice forks the equipment path; the plan is generated from the full answer set.

```mermaid
flowchart TD
  G[1 · Goal] --> EX[2 · Experience]
  EX --> LOC{3 · Where will you train?}
  LOC -- Gym --> GE[4 · Gym equipment checklist]
  LOC -- Home --> HE[4 · Home equipment kit]
  LOC -- Both --> GE2[4a · Gym checklist] --> HE2[4b · Home kit]
  GE --> FRQ[5 · Frequency]
  HE --> FRQ
  HE2 --> FRQ
  FRQ --> TGT[6 · Targets / TDEE]
  TGT --> GEN((Plan generator))
  GEN --> PR[7 · Plan ready — pick a plan]
  PR --> T[(Today)]
```

### Branch rules (what each choice changes)

| Choice on **step 3** | Next screen(s) | What the generator does |
|---|---|---|
| **At a gym** | Gym equipment checklist (toggles) | Programs use only the gear toggled **on**. Default = all on; user toggles off what's missing. |
| **At home** | Home equipment kit (multi-select) | Bodyweight always available; adds DB/bands/bar/etc. if selected. Generates a **home program**. |
| **Both** | Gym checklist → Home kit | User gets both equipment sets; each session can be tagged Gym or Home, and Swap respects the active context. |

### Generator inputs → output
`goal + experience + location + equipment[] + frequency + body stats` →
- **Split** (Full Body 3× / Upper-Lower 4× / PPL 5–6×) from frequency + experience
- **Exercise selection** filtered to available equipment (never programs an unavailable lift)
- **Starting loads** from experience + body weight (Epley-based)
- **Calories & macros** from TDEE + goal
- **Plan-ready screen** shows the recommended plan first, plus 2 alternatives the user can pick instead. Choosing one → `Today`.

> Every onboarding step has **Back** (returns to prior step, answers preserved) and a progress bar (7 dots). Quitting mid-flow saves progress; relaunch resumes here.

---

## 2. Main app — tab structure

5 tabs (bottom floating nav on phone; left sidebar on desktop web). Each tab is its own navigation stack.

```
(app)
├── Today        ← default landing
├── Train
├── Nutrition
├── Progress
└── Coach
```

`+` quick-add and Settings are **global** (accessible from any tab header), not tabs themselves.

---

## 3. Tab flows

### 3.1 Today (tab 0 · Daily OS)
```mermaid
flowchart LR
  TD[Today timeline] -- tap ritual check --> TD
  TD -- Edit --> RE[Routine editor] --> TD
  TD -- + / quick action --> QA[Quick-add sheet]
  QA --> Meal[Food search] & Water[Water] & Weigh[Body weight] & Wk[Start workout]
  TD -- score hits ≥80% --> PK[Peak Day celebration]
  PK -- Share --> SocialShare[(Share sheet)]
```
- Checking the **last** ritual that crosses 80% triggers the **Peak Day** celebration automatically.
- Quick-add is a bottom sheet → routes into the relevant logger, then back to Today.

### 3.2 Train (tab 1)
```mermaid
flowchart TD
  TH[Train home · week strip] -- Start workout --> WL[Workout logger]
  TH -- pick a day --> WL
  TH -- Programs --> PL[Program library Gym/Home]
  PL --> PD[Program detail] --> PE[Program editor]
  PD -- This is my plan --> TH
  WL -- log set --> WL
  WL -- between sets --> RT[Rest timer] --> WL
  WL -- swap icon --> SW[Swap exercise ✦]
  SW -- pick alt --> WL
  WL -- finish --> WS[Workout summary · PRs] --> TH
  TH -- History --> HX[History] --> WS
  TH -- exercise --> EL[Exercise library ✦] --> ED[Exercise detail]
```
- **Swap exercise ✦** only lists alternatives that match the user's equipment; unavailable ones are shown greyed with a hint to enable them in Settings → Equipment.
- **Program library** is filtered by a Gym/Home segmented control reflecting the user's setup.

### 3.3 Nutrition (tab 2)
```mermaid
flowchart LR
  MD[Macro day] -- Add / + --> FS[Food search]
  FS -- pick food --> FD[Food detail] -- Add --> MD
  FS -- create --> CF[Create food] --> MD
  MD -- water card --> WT[Water]
```

### 3.4 Progress (tab 3)
```mermaid
flowchart LR
  PO[Progress overview] --> BW[Body weight]
  PO --> MS[Measurements]
  PO --> PH[Progress photos] --> BA[Before / After]
  PO --> STR[Strength · PRs]
  PO --> SL[Sleep]
  PO --> STP[Steps / activity]
```
- Also reachable: **Goals**, **Achievements**, **Leaderboard** (gamification cluster) — surfaced from Progress + Today.

### 3.5 Coach (tab 4)
```mermaid
flowchart TD
  CC[Coach chat] -- user states constraint --> SUG{Coach suggests}
  SUG -- equipment limit --> ALT[Equipment-aware plan options] --> WL2[apply to Train]
  SUG -- stall detected --> CA[Coach · plan adjust ✦] -- Apply --> Train
```
- Coach is proactive: a detected stall/poor recovery opens **Coach · plan adjust** with toggleable suggested changes that write back into the program.

---

## 4. Social & Gamification cluster

```mermaid
flowchart LR
  Today -. peak day .-> Ach[Achievements]
  Friends --> Squad[Squad · shared goal]
  Friends -- + --> Inv[Invite]
  Leaderboard <--> Squad
  Inv --> Ext[(WhatsApp / link)]
```
Entry points: Friends/Leaderboard from Today header + Progress; Invite from Friends and empty states.

---

## 5. Settings & cross-cutting flows

```mermaid
flowchart TD
  Any[Any tab header] --> SET[Settings]
  SET --> PRF[Profile]
  SET --> EQ[Equipment ✦]
  SET --> RM[Reminders]
  SET --> CA[Connected apps]
  SET --> PREM[Premium]
  SET --> NOT[Notifications]
  EQ -- Save & re-check --> RECHK((Re-validate plan)) --> Train
```

### The equipment-change loop (important)
Editing **Settings → Equipment ✦** re-runs exercise validation against the new gear:
- Any programmed exercise now **unavailable** → auto-swapped to the closest available equivalent (user is shown what changed).
- Newly **available** equipment → offered as better alternatives where relevant.
- This is the same engine the onboarding generator uses, so gym↔home moves are seamless.

### Premium gating
`Coach` (beyond basics), advanced analytics, and unlimited photos are gated → tapping them when free routes to **Premium · paywall**, then back to the originating screen on success.

---

## 6. Route table (Expo Router)

| Route | Screen |
|---|---|
| `(auth)/welcome` | Welcome |
| `(auth)/sign-up` · `/log-in` · `/forgot` | Auth |
| `(onboarding)/goal…/plan-ready` | 7-step onboarding (location branches to `gym-equipment` or `home-equipment`) |
| `(app)/today` | Today (tab) |
| `(app)/today/routine` · `/quick-add` · `/peak-day` | Today sub-routes (modals) |
| `(app)/train` | Train home (tab) |
| `(app)/train/workout` · `/rest` · `/swap` · `/summary` · `/history` | Workout flow |
| `(app)/train/exercises` · `/exercise/[id]` · `/programs` · `/program/[id]` · `/program/[id]/edit` | Library & programs |
| `(app)/nutrition` · `/search` · `/food/[id]` · `/create` · `/water` | Nutrition (tab) |
| `(app)/progress` · `/weight` · `/measurements` · `/photos` · `/before-after` · `/strength` · `/sleep` · `/steps` | Progress (tab) |
| `(app)/coach` · `/coach/adjust` | Coach (tab) |
| `(app)/goals` · `/achievements` · `/leaderboard` · `/friends` · `/squad/[id]` · `/invite` | Goals & Social |
| `(app)/settings/*` | Settings (profile, equipment, reminders, connected, premium, notifications) |

---

## 7. Global rules
- **Back** everywhere returns to the prior screen with state intact; modals (quick-add, rest, celebration, swap) dismiss to their parent.
- **Deep links / notifications** route directly (e.g., "Workout in 30 min" → `train/workout`; "Aman nudged you" → `friends`).
- **Offline**: logging works offline and syncs on reconnect; read screens show cached data with a stale badge.
- **First-run empty states** for each tab guide the user to their first action (e.g., Progress with no data → "Log your first weigh-in").
