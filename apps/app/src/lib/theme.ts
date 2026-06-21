// Fitness OS — "Momentum" design system (dark-first).
// Hero = electric-emerald "Volt": doubles as the brand color AND the
// "green day" signal (hit your daily score → your day turns green).
// See docs/10-brand-design-system.md for the full system + light mode.

export const c = {
  // surfaces (cool near-black ink → elevated graphite)
  bg: "#0A0D12",
  card: "#12171E",
  card2: "#1A212B",
  surfaceHover: "#222B36",
  border: "#28333F",
  borderSubtle: "#1C242E",

  // text
  text: "#EEF3F7",
  muted: "#93A1B0",
  faint: "#5E6B79",

  // brand hero (Volt) — CTAs, success, "done", green-day
  primary: "#36E27E",
  primaryDim: "#15301F", // soft tint background (chips/fills)
  primaryText: "#06140C", // text/icon ON a primary fill (dark for contrast)
  green: "#36E27E",

  // semantic accents
  amber: "#FF8A3D", // energy / streaks / calories / "fire"
  accent: "#8B7BFF", // AI coach / premium / focus
  sky: "#38BDF8", // water / info / charts
  warn: "#F5B544",
  red: "#F4566E", // danger (rose, softer than pure red)
};

// Gradients (use with expo-linear-gradient or as CSS on web).
export const gradients = {
  score: ["#36E27E", "#15C8B4"] as const, // emerald → teal (score ring, progress)
  streak: ["#FF8A3D", "#F4566E"] as const, // orange → rose (streak/fire)
  ai: ["#8B7BFF", "#5B8DEF"] as const, // violet → blue (coach/premium)
  hero: ["#0A0D12", "#10211A"] as const, // subtle dark vignette
};

export const sp = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 };
export const radius = { sm: 10, md: 14, lg: 18, xl: 24, pill: 999 };

// Type scale (pair with display=Sora, body=Inter once fonts are wired — see brand doc).
export const type = {
  display: { fontSize: 30, fontWeight: "800" as const, letterSpacing: -0.5 },
  h1: { fontSize: 24, fontWeight: "800" as const, letterSpacing: -0.3 },
  h2: { fontSize: 18, fontWeight: "700" as const },
  body: { fontSize: 15, fontWeight: "400" as const },
  label: { fontSize: 13, fontWeight: "600" as const },
  stat: { fontSize: 40, fontWeight: "900" as const, letterSpacing: -1 },
};
