import type { GeneratedRoutineItem, OnboardingAnswers, SupplementKey } from "./types";

const SUPPLEMENT_DEFAULTS: Record<SupplementKey, { time: string; title: string; emoji: string }> = {
  creatine: { time: "07:00", title: "Creatine 5g", emoji: "💊" },
  protein: { time: "07:00", title: "Protein shake", emoji: "🥤" },
  multivitamin: { time: "07:00", title: "Multivitamin", emoji: "💊" },
  omega3: { time: "19:00", title: "Omega-3", emoji: "💊" },
  vitamin_d: { time: "07:00", title: "Vitamin D", emoji: "☀️" },
  magnesium: { time: "22:00", title: "Magnesium", emoji: "💊" },
  preworkout: { time: "17:00", title: "Pre-workout", emoji: "⚡" },
};

/**
 * Seeds the daily routine/playbook template from onboarding answers. This is
 * a per-weekday-type template — "Workout" only actually applies on training
 * days, which the server resolves separately against the generated program's
 * day count when creating each day's `routine_checks` scaffold.
 */
export function generateDailyRoutine(answers: OnboardingAnswers): GeneratedRoutineItem[] {
  const items: GeneratedRoutineItem[] = [];
  let order = 0;

  items.push({
    time: "06:30",
    title: "Wake + 500ml water",
    type: "wakeup",
    emoji: "☀️",
    isActive: true,
    orderIndex: order++,
  });

  for (const key of answers.supplements) {
    const preset = SUPPLEMENT_DEFAULTS[key];
    items.push({ time: preset.time, title: preset.title, type: "supplement", emoji: preset.emoji, isActive: true, orderIndex: order++ });
  }

  items.push({
    time: "17:30",
    title: "Workout",
    type: "workout",
    emoji: "🏋️",
    isActive: true,
    orderIndex: order++,
  });

  items.push({
    time: "21:00",
    title: `Water — ${(answers.waterGoalMl / 1000).toFixed(1)}L`,
    type: "water",
    emoji: "💧",
    isActive: true,
    orderIndex: order++,
  });

  items.push({
    time: "22:30",
    title: "Sleep wind-down",
    type: "sleep",
    emoji: "🛌",
    isActive: false, // off by default — matches the Bold v3 mockup's routine editor
    orderIndex: order++,
  });

  return items.sort((a, b) => a.time.localeCompare(b.time) || a.orderIndex - b.orderIndex);
}
