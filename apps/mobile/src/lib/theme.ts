/**
 * Design tokens for the "Bold v3 · Sunset Orange" system — ported from
 * design-explorations/bold-v3-all-screens.html and docs/12-motion-and-craft-system.md.
 * Colors are kept 1:1 with the mockup's CSS custom properties so screens read
 * as the same system, not a reinterpretation.
 */

export const color = {
  bg: "#0A0A0B",
  bg2: "#0E0E10",
  card: "#151518",
  card2: "#1C1C20",
  line: "#26262B",
  text: "#F4F4F6",
  sub: "#9A9AA4",
  faint: "#6A6A73",
  accent: "#FF7A3D",
  accentLite: "#FF9D63",
  accentDeep: "#F2622E",
  onAccent: "#1C0A02",
  blue: "#8FB7FF",
  violet: "#C3A8F0",
  amber: "#F4CE6B",
  rose: "#FF9DA6",
  teal: "#7BE0C2",
} as const;

export const radius = {
  lg: 30,
  md: 22,
  sm: 16,
  xs: 12,
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 28,
} as const;

export const font = {
  display: "InstrumentSans_700Bold",
  displayItalic: "InstrumentSans_600SemiBold_Italic",
  body: "Inter_400Regular",
  bodyMedium: "Inter_500Medium",
  bodySemibold: "Inter_600SemiBold",
  bodyBold: "Inter_700Bold",
} as const;

// Matches the mockup's --ease / --spring cubic-beziers for Reanimated's
// Easing.bezier / withSpring config.
export const motion = {
  ease: { c1: 0.22, c2: 1, c3: 0.36, c4: 1 },
  spring: { damping: 14, stiffness: 180, mass: 0.9 }, // interruptible, "pop" feel
  durationEnter: 550,
} as const;

export const shadow = {
  card: {
    shadowColor: "#000",
    shadowOpacity: 0.5,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 12 },
    elevation: 8,
  },
  accentGlow: {
    shadowColor: color.accent,
    shadowOpacity: 0.55,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 10 },
    elevation: 10,
  },
} as const;

/**
 * Responsive system for the "app on desktop" pattern. On phones the UI is a
 * full-width single column; on tablet/desktop web it becomes a centered column
 * (never edge-to-edge) with wider gutters — the same idiom Instagram/Linear use
 * for a native product on a big screen. Breakpoints match the design-system
 * recommendation (375 / 768 / 1024 / 1440).
 */
export const breakpoint = {
  sm: 375,
  md: 768,
  lg: 1024,
  xl: 1440,
} as const;

// Max content width for the centered column. Content screens (forms, feeds,
// detail) read best around a phone-ish width even on desktop; a slightly wider
// cap gives dashboards room for 2-up grids without stretching text lines.
export const layout = {
  contentMaxWidth: 560,
  wideMaxWidth: 720,
  gutterMobile: spacing.lg, // 16
  gutterWide: spacing.xxl, // 28
  // Vertical space a pinned bottom CTA needs to clear the floating tab bar
  // (tab bar is 64h + 13 bottom margin ≈ 77; round up for breathing room).
  tabBarClearance: 92,
} as const;
