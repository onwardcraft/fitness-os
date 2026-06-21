# 10 — Brand & Design System ("Momentum")

**Status:** v1 — dark palette implemented in `apps/app/src/lib/theme.ts`; fonts + full component polish staged in `11-execution-plans.md §1`.
**Grounded in:** 2026 design-trend research — dark mode as the *primary* surface (OLED-friendly), one bold accent + elevated neutrals = premium and eye-friendly, green/blue accents are gym-readable. Sources: [Muzli 2026 patterns](https://muz.li/blog/whats-changing-in-mobile-app-design-ui-patterns-that-matter-in-2026/), [Envato color trends](https://elements.envato.com/learn/color-scheme-trends-in-mobile-app-design), [DesignRush fitness apps](https://www.designrush.com/best-designs/apps/trends/fitness-app-design-examples), [UpDivision color 2026](https://updivision.com/blog/post/ui-color-trends-to-watch-in-2026).

---

## 1. Brand strategy

**Positioning:** the daily fitness *operating system* + game — premium, motivating, never shouty.
**Personality:** disciplined, energetic, encouraging, modern. Coach-who-believes-in-you, not drill-sergeant or "gym-bro neon."
**Why a new theme:** the old navy + flat blue felt generic. GYMVERSE owns harsh safety-yellow. We claim **electric emerald ("Volt")** — distinct, athletic, premium.

### The "Green Day" idea (brand ↔ product tie-in)
Our North Star is the **green-day rate** (days you complete ≥80% of your plan). The hero color *is* green: when you win the day, your score ring, checks, and UI light up green. The brand color and the core habit reinforce each other — every green day is on-brand.

---

## 2. Color system

### Dark theme (default — implemented)
| Token | Hex | Use | On-color |
|---|---|---|---|
| `bg` | `#0A0D12` | App background (cool ink, OLED true-ish black) | text |
| `card` | `#12171E` | Cards / sheets | text |
| `card2` | `#1A212B` | Inputs / raised / chips | text |
| `surfaceHover` | `#222B36` | Pressed/hover | text |
| `border` | `#28333F` | Dividers, card borders | — |
| `borderSubtle` | `#1C242E` | Faint separators | — |
| `text` | `#EEF3F7` | Primary text | — |
| `muted` | `#93A1B0` | Secondary text | — |
| `faint` | `#5E6B79` | Tertiary/placeholder | — |
| **`primary` (Volt)** | **`#36E27E`** | CTAs, success, "done", green-day | `primaryText` |
| `primaryDim` | `#15301F` | Soft green fill (chips, tints) | text |
| `primaryText` | `#06140C` | Text/icon ON a primary fill (dark = AA contrast) | — |
| `amber` | `#FF8A3D` | Energy / streaks / calories / "fire" | `primaryText` |
| `accent` (violet) | `#8B7BFF` | AI Coach / premium / focus | white |
| `sky` | `#38BDF8` | Water / info / charts | `primaryText` |
| `warn` | `#F5B544` | Warnings | dark |
| `red` | `#F4566E` | Danger (rose — softer than pure red) | white |

**Contrast:** `text` on `bg` ≈ 15:1; `muted` on `bg` ≈ 6:1 (AA). On bright fills (`primary`/`amber`/`sky`) always use `primaryText` (dark) — never white — for AA. Violet/red use white.

### Gradients (`gradients` export)
- **score:** `#36E27E → #15C8B4` (emerald→teal) — score ring, progress arcs.
- **streak:** `#FF8A3D → #F4566E` (orange→rose) — streak/fire, achievements.
- **ai:** `#8B7BFF → #5B8DEF` (violet→blue) — Coach/premium surfaces.
- **hero:** `#0A0D12 → #10211A` — subtle dark vignette behind hero/score.

### Light theme (spec — implement in §1 of exec plan)
`bg #F5F8FA · card #FFFFFF · card2 #EDF2F6 · border #E2E8F0 · text #0E1620 · muted #5B6675 · primary #10B869 (darker emerald for contrast on white) · primaryText #FFFFFF · amber #F97316 · accent #6D5CF0 · sky #0EA5E9 · red #E11D48`. Follow OS setting; default dark.

---

## 3. Typography
- **Display/headlines:** **Sora** (geometric, modern, athletic) — `@expo-google-fonts/sora`. Used for screen titles, stats, big numbers. Consider slight negative letter-spacing.
- **Body/UI:** **Inter** — `@expo-google-fonts/inter`. Labels, paragraphs, inputs.
- **Numerals:** tabular figures for stats/timers so digits don't jitter.
- **Scale** (`type` export): display 30/800, h1 24/800, h2 18/700, body 15/400, label 13/600, stat 40/900. Line-height ≈ 1.35 body, 1.1 stats.
- **Tone of type:** confident, a little condensed-bold for energy on key CTAs (avoid all-caps walls — GYMVERSE over-uses caps; we use Title Case + selective uppercase labels).

> Fonts not yet wired (system font in use). Wiring step in `11 §1`.

---

## 4. Space, shape, elevation, motion
- **Spacing** (`sp`): 4/8/12/16/24/32 — 8pt-ish grid.
- **Radius** (`radius`): sm 10 · md 14 · lg 18 · xl 24 · pill. Cards = lg; inputs/chips = md/pill; sheets = xl top.
- **Elevation (dark):** rely on surface steps (`bg`→`card`→`card2`) + 1px `border`; reserve glow (primary at 12–20% alpha) for the active/score element only. No heavy drop shadows on dark.
- **Motion:** 150–220ms ease-out for taps; spring for sheets; score ring animates fill on load; check toggles a quick scale+color pop; **confetti/haptic** on completing a green day or PR. Respect reduced-motion.
- **Touch targets:** ≥44px. Bottom-sheet inputs on mobile.

---

## 5. Iconography & imagery
- **Icons:** single-line, 2px stroke, rounded joins (lucide-style). Muscle-group glyphs for exercises (anatomy icons like GYMVERSE).
- **Exercise media:** clean, consistent demo images/video on a neutral backdrop; male/female model option. (Seeded from `free-exercise-db`; see exec plan.)
- **Photography (marketing/empty states):** real, candid, diverse, low-key dramatic lighting; avoid stocky/over-posed.
- **Emoji** are OK in the timeline (warm, scannable) but never in formal data/labels.

---

## 6. Data-viz palette
Order: `primary #36E27E` → `accent #8B7BFF` → `amber #FF8A3D` → `sky #38BDF8` → `red #F4566E`. Weight line = primary with area-gradient; PR markers = amber dots; goal line = muted dashed. Grid = `borderSubtle`. Smoothed trend = primary; raw points = muted.

---

## 7. Voice & tone
- **Encouraging, specific, brief.** "Hit 40kg×8 twice — bump to 42.5kg." not "Great job champion!!!".
- **Score copy** scales with %: `Perfect day! 🏆` / `Crushing it 🔥` / `Solid day 💪` / `Slow start — knock out the next one`.
- **No shame** on misses: "Tough day — reset, go again tomorrow."
- **Share copy** is proud but humble; never spammy.

---

## 8. Share-card visual system (virality)
A branded, screenshot-perfect card generated for any milestone (workout done, PR, green day, streak, transformation). Spec:
- 1080×1920 (story) and 1080×1080 (square) variants.
- Dark `bg` + `gradients.score` accent bar; big `stat` numeral; one line of context; small `💪 Fitness OS` wordmark + subtle QR/handle for attribution.
- Types: **PR card** (lift + new max), **Green-Day card** (score ring), **Streak card** (🔥 N days), **Workout card** (volume/min/exercises), **Before/After** (two photos + weeks elapsed).
- Rendered server-side (Worker + canvas/Satori-style) so it's consistent and works for OG link previews; also shareable as image to WhatsApp/IG/X. (Build detail in `11 §9`.)

---

## 9. Component specs (current + target)
Implemented in `lib/ui.tsx`: `Card`, `H1/H2/Muted`, `Button` (primary/green=dark text, ghost), `ProgressBar`, `NavBar`. Target additions: `ScoreRing` (gradient + animated), `Chip`, `StatTile`, `SegmentedControl` (period switcher), `Sheet` (bottom-sheet), `Badge` (PR/streak), `Avatar`, `EmptyState`, `Skeleton`, `MuscleIcon`, `ExerciseCard` (with media), `ShareCard`, `FriendRow`, `LeaderboardRow`. All consume tokens — no hard-coded colors.

---

## 10. Implementation status & next
- ✅ Dark palette + tokens live in `theme.ts`; buttons/checks/score now emerald; contrast fixed (dark text on fills).
- �doc Light mode, Sora/Inter fonts, gradient score ring, share-card kit, component library expansion → tracked in `11-execution-plans.md §1`.
- **Rule:** every new screen pulls from `c`, `gradients`, `sp`, `radius`, `type`. No literal hex in screens.
