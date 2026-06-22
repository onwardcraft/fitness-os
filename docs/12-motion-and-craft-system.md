# 12 · Motion & Craft System — Bold v3

Goal: take the Bold theme from "clean but flat" to "premium and alive," matching the reference apps (Oripio, the lime expense tracker, TripGlide). Live prototype: `design-explorations/bold-v3-motion.html`.

---

## 1. The three levers that create "premium"

The references beat our v1 on exactly three things. Every screen must satisfy all three.

1. **One bold hero per screen.** A single color-block card (lime gradient + sheen) carrying one oversized number. Everything else is quiet. Never two heroes competing.
2. **Motion as feedback.** Physics-based, interruptible springs — not linear fades. Every state change *moves*: entrances stagger up, numbers count, rings draw, the segmented pill slides, checks draw on, bars grow.
3. **Soft layered depth.** 28–32px radii, generous whitespace, soft shadows, card-on-card. No uniform flat panels edge-to-edge.

---

## 2. Visual tokens (refined from v2)

| Token | Value | Note |
|---|---|---|
| `bg` | `#060608` → radial `#0E0E10` | near-black, subtle top glow |
| `card` / `card2` | `#151518` / `#1C1C20` | two elevations |
| `line` | `#26262B` | hairline borders |
| `accent` | `#FF7A3D` (sunset orange) | the **one** bright brand voice |
| `accentLite` | `#FF9D63` | hero gradient start |
| `accentDeep` | `#F2622E` | gradient end + pressed |
| `onAccent` | `#1C0A02` | text/icons on orange |

> **Naming:** the daily ≥80% reward is now **"Peak Day 🔥"** (was "Green Day"). The celebration uses the orange accent — no separate green. Reserve a muted red/amber only for genuine error/warning states.
| category | blue `#8FB7FF` · violet `#C3A8F0` · amber `#F4CE6B` · rose `#FF9DA6` · teal `#7BE0C2` | chips only, never large fills |
| radii | 30 / 22 / 16 px | hero / card / row |
| shadow | `0 24px 60px -24px rgba(0,0,0,.7)` | soft, never hard |

**Type:** Instrument Sans (display/numbers, 700, tight `-.02em`) + Inter (body/labels). Numbers are the star — 38–64px for heroes, with the unit/decimal at ~40% size and opacity.

---

## 3. Motion tokens

| Use | Curve | Duration |
|---|---|---|
| Standard ease (entrances, layout) | `cubic-bezier(.22,1,.36,1)` | 450–600ms |
| Spring (press, pill, selection, pop) | `cubic-bezier(.34,1.56,.64,1)` | 180–420ms |
| Count-up | ease-out cubic | 900ms, 250ms delay |
| Ring / check draw | ease | 300ms–1.1s |
| Bar grow | ease, **70ms stagger** | 800ms |

Rules: animations are **interruptible** (Apple HIG), respect `prefers-reduced-motion`, and never block input. Entrances stagger top-to-bottom on screen mount.

---

## 4. Signature interactions (all demonstrated in the prototype)

- **Spring entrance** — cards translateY(16px)+fade, staggered 50ms each, on screen focus.
- **Press feedback** — `scale(.96–.9)` spring on every tappable (buttons, quick-actions, rows).
- **Score ring draw** — stroke-dashoffset animates 0→82% over 1.1s; number counts up in sync.
- **Count-up numbers** — score, volume, streak, PRs all animate from 0.
- **Sliding segmented control** — active pill physically slides between Week/Month/Year.
- **Staggered bar chart** — bars grow from baseline, 70ms apart, one highlighted in lime.
- **Draw-on check** — timeline checkbox: box fills lime, tick path draws, row strikes + dims.
- **Rest timer** — circular countdown ring depletes; haptic tick at 3-2-1.
- **Typing indicator** — 3 bouncing dots while the AI coach "thinks."
- **Peak-Day burst** — check scales in with overshoot, path draws, confetti rains (Lottie in prod).
- **Selection** — onboarding choice cards: border lights lime, radio fills with drawn check.

---

## 5. Production stack (Expo-universal: web + iOS + Android)

| Need | Library | Why |
|---|---|---|
| Core animation | **Reanimated 3** | UI-thread worklets, 60–120fps even under JS load. Bundled with Expo. |
| Declarative API | **Moti** | Framer-Motion-style `from`/`animate`/`exit` on top of Reanimated — 10× less code for entrances/transitions. |
| Rings, charts, custom draws | **react-native-skia** | The score ring, rest ring, bar charts as real GPU canvas (gradients, shaders) instead of fragile SVG. |
| Haptics | **expo-haptics** | `impactAsync` on every check / log / PR; `notificationAsync(success)` on Peak Day. |
| Celebration | **lottie-react-native** | Confetti burst + check-draw as one designed asset. |
| Gestures | **react-native-gesture-handler** | Swipe-to-complete rows, draggable sheets, pull-to-refresh. |

Motion tokens above map 1:1 to Reanimated `withSpring`/`withTiming` configs. Apple HIG (interruptible springs) + Material 3 (emphasized easing) both satisfied by the two-curve system.

---

## 6. Build order (bake into the real app)

1. **Tokens first** — update `theme.ts` with refined palette, radii, shadow, the two motion curves, type scale.
2. **Component kit** (shared, web+native):
   `Hero`, `ScoreRing` (Skia), `QuickActionRow`, `TimelineRow` (draw-on check + haptic), `SegmentedControl` (sliding pill), `BarChart` (Skia, staggered), `StatCard`, `SetRow`, `RestTimer`, `BigButton` (spring press), `ChatBubble`+`TypingDots`, `ChoiceCard`, `CelebrationSheet` (Lottie).
3. **Re-skin live screens** in order: Today → Workout → Progress → Coach → Onboarding → Peak-Day.
4. **Wrap entrances** with a `<Screen>` that runs the staggered Moti entrance on focus.
5. **Reduced-motion** fallback path everywhere.
