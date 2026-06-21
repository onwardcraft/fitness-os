# 06 — UX Research & Design Direction

Analyzed: **Hevy, Strong, Fitbod, MyFitnessPal, MacroFactor** (+ Notion for information design). Goal: extract the patterns worth copying, the traps worth avoiding, and translate them into concrete screen/flow/component decisions for Fitness OS.

---

## 1. Competitive teardown

| App | Strongest at | Best UX pattern to steal | Weakness to avoid |
|---|---|---|---|
| **Strong** | Set logging speed | The set-grid: prev column + weight/reps/✓ inline, big tap targets, auto rest-timer on check | Dated visuals; weak analytics; paywalled history |
| **Hevy** | Modern logging + social | "Previous performance" inline per set; clean rest timer; routine folders; PR badges | Social can distract from the personal-coach feel |
| **Fitbod** | Auto-programming | Recovery/muscle heat-map; "what to do today" with auto weight suggestions | Black-box recommendations; subscription-gated core |
| **MyFitnessPal** | Food database breadth | Barcode scan, recent/frequent foods, quick-add macros, meal grouping | Cluttered UI, ads, slow logging, dark-pattern upsells |
| **MacroFactor** | Nutrition science + trust | **Adaptive TDEE from weight+intake trend**; weight **trend line** (not noisy daily); fast food logger; "no judgment" tone | Premium-only; nutrition-only (no training depth) |

### Cross-cutting lessons
1. **Logging speed is the product.** The apps people stick with minimize taps to record a set or a meal. Every extra modal loses adherence.
2. **Always show "last time."** The single most motivating data point during a workout is what you did previously — show it inline, not a tap away.
3. **Trend > daily noise.** MacroFactor's weight *trend line* (smoothed) reframes scale anxiety. We adopt a smoothed trend overlay on raw weight.
4. **Today-first home.** Open to "what do I do right now," not a settings-heavy dashboard.
5. **Respectful tone.** No shame mechanics; encouraging streaks, gentle nudges.
6. **Notion's information design:** calm density, clear hierarchy, consistent cards — our visual north star over neon "gym bro" aesthetics.

---

## 2. Best-in-class flows we adopt

### Workout logging (Strong/Hevy hybrid) — the hero flow
```
Today → [Start Push] → Exercise card stack
┌─────────────────────────────────────────┐
│ Bench Press            ⏱ rest 1:30 ▸     │
│ Target 4 × 8           est 1RM 52kg ↑    │
│ ┌───┬─────────┬──────┬──────┬───┐        │
│ │Set│ Prev    │ kg   │ reps │ ✓ │        │
│ ├───┼─────────┼──────┼──────┼───┤        │
│ │ 1 │ 40×8    │ 40   │ 8    │ �«│  ← tap ✓ starts rest timer
│ │ 2 │ 40×8    │ 40   │ 8    │ ☐ │        │
│ │ 3 │ 42.5×8  │ 42.5 │ 8    │ ☐ │        │
│ │ 4 │ 42.5×7  │ 42.5 │ —    │ ☐ │        │
│ └───┴─────────┴──────┴──────┴───┘        │
│ ＋ Add set          📝 Note               │
│ 💡 Hit 40×8 ×2 sessions → try 42.5kg      │
└─────────────────────────────────────────┘
```
Principles: numeric keypad on focus, value pre-filled from last time, ✓ auto-advances + starts the (DO-owned) rest timer, recommendation banner inline, note one tap away.

### Nutrition logging (MFP/MacroFactor speed)
- Search → **Recent / Frequent / Custom** tabs first (most logs are repeats).
- Quantity stepper with common serving presets; macros update live.
- Meal buckets (Breakfast/Lunch/Dinner/Snack) with running totals; day ring shows calories + macro split.
- Barcode scan and "quick add macros" deferred to Phase 2.

### Weight & body (MacroFactor trend)
- Single tap to log AM weight; chart shows **raw dots + smoothed trend line**; goal line overlaid.
- Measurements as a small grid; "since last" deltas with up/down arrows.

### Progress photos (private, comparison-first)
- Capture/upload by pose; **side-by-side compare** with date slider; never social by default.

---

## 3. Screen inventory (Phase 1)

| # | Screen | Notes |
|---|---|---|
| 1 | Landing / marketing | SSR, signup CTA |
| 2 | Sign up | name,email,password,confirm |
| 3 | Log in | + remember, forgot link |
| 4 | Forgot / Reset password | token flow |
| 5 | Verify email | success/expired states |
| 6 | Onboarding wizard | 5 steps (below) |
| 7 | **Dashboard / Today** | hero screen |
| 8 | Workout: program list | active + archived |
| 9 | Program editor | days + exercises, drag order |
| 10 | Exercise library | search, filter, custom |
| 11 | **Active workout** | the hero logging screen |
| 12 | Workout summary | volume, PRs, recommendations |
| 13 | Workout history | list + detail |
| 14 | Progressive overload detail | per-exercise charts |
| 15 | Nutrition day | meals + macro rings |
| 16 | Food search / create | recents-first |
| 17 | Water | quick-add + day/week/month |
| 18 | Supplements | checklist + reminders |
| 19 | Weight | log + trend chart |
| 20 | Measurements | grid + deltas |
| 21 | Progress photos | gallery + compare |
| 22 | Sleep | log + trend |
| 23 | Habits | streak checklist + calendar heatmap |
| 24 | Goals | list + progress rings |
| 25 | Analytics | period switcher, multi-metric |
| 26 | Reports | weekly/monthly |
| 27 | Notifications / inbox | + reminder settings |
| 28 | Settings / profile | units, tz, targets, account, export/delete |

### Onboarding wizard (5 steps)
1. Basics: age, gender, height, weight
2. Goal: lose fat / build muscle / recomp / maintain + activity level + experience
3. Targets: target weight, calories, protein/carbs/fat (auto-suggested from goal via Mifflin-St Jeor + activity), water, sleep
4. Schedule: training days (prefill Push/Pull/Legs/Rest/Upper/Legs+Abs/Rest), wake & gym time
5. Confirm → seed a starter program + exercise/food library → land on Today

---

## 4. Navigation model
- **Mobile (primary):** bottom tab bar — **Today · Workout · Nutrition · Progress · More**. A center **＋ quick-action** FAB (Log meal / Add water / Add weight / Start workout / Add measurement).
- **Desktop:** left sidebar with the same sections expanded; content max-width for readability (Notion-like).
- Deep-linkable routes; back-safe; resume-active-workout banner persists across the app.

---

## 5. Component library (shadcn/ui-based)
Primitives: Button, Input, NumberStepper, Card, Tabs, Dialog/Sheet (bottom-sheet on mobile), Drawer, Toast, Progress ring/bar, Badge (PR/streak), Avatar, Calendar/heatmap, Skeleton, EmptyState, Chart wrappers (Recharts), DataGrid (set grid), Segmented control (period switcher), Stepper (wizard), RestTimer, MacroRing, MetricDeltaPill.

Design tokens: 8pt spacing grid, 2 font sizes for data vs label, semantic color (success/warn/info), large touch targets (≥44px), dark mode first-class (gym lighting), reduced-motion respected.

---

## 6. Accessibility & responsiveness
- WCAG 2.2 AA: contrast, focus rings, labels on every input, keyboard operable, `aria-live` for rest-timer + toasts.
- Touch-first: thumb-reachable primary actions, no hover-only affordances.
- Responsive: single-column mobile → two-column tablet → sidebar+content desktop. Charts reflow; tables become stacked cards on narrow screens.
- Performance as UX: optimistic updates, skeletons, < 2.5s TTI on mid-tier mobile, offline-tolerant logging.

---

## 7. Dashboard layout (Today) — wireframe
```
┌───────────────────────────────────────────┐
│ Good morning, Ritik          🔔  ⚙        │
│ Sat • Legs + Abs day                       │
├───────────────────────────────────────────┤
│ [ ▶ Start Workout ]   (primary, full-width)│
├───────────────────────────────────────────┤
│ Today's Goals                              │
│ Calories ▓▓▓▓▓▓░░ 1450/2200                 │
│ Protein  ▓▓▓▓▓░░░ 120/160 g                 │
│ Water    ▓▓▓░░░░░ 2.0/4.0 L                 │
│ Sleep    ▓▓▓▓▓▓▓░ 7.2/8 h                   │
├───────────────────────────────────────────┤
│ ⬛ Calories  ⬛ Protein  ⬛ Weight ↓0.3kg     │  ← summary cards
├───────────────────────────────────────────┤
│ Quick: [＋Meal][＋Water][＋Weight][＋Measure] │
├───────────────────────────────────────────┤
│ Habits  🔥 Gym 4d  💧 5d  🥩 3d              │
└───────────────────────────────────────────┘
```

These patterns directly inform the Functional Requirements and Acceptance Criteria in the PRD (`07-prd.md`).
