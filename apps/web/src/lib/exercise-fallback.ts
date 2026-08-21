type Exercise = {
  name: string;
  slug: string;
  primaryMuscle: string;
  muscleGroup: string;
  equipment: string;
  difficulty: string;
  isCompound: boolean;
};

const setup: Record<string, (e: Exercise) => string> = {
  Barbell: (e) =>
    `Set a bar at a height you can unrack without shrugging. Feet planted, trunk braced, then take the ${e.name.toLowerCase()} load.`,
  Dumbbell: (e) =>
    `Pick a pair you can control through a full range. Sit or stand tall, lock the ribs down, then start the ${e.name.toLowerCase()}.`,
  Cable: (e) =>
    `Set the pulley so the cable lines up with the working limb. Take a split or square stance you can hold still, then start the ${e.name.toLowerCase()}.`,
  Machine: (e) =>
    `Adjust the seat so the machine's pivot matches the joint you are training. Strap in if there is a pad, then start the ${e.name.toLowerCase()}.`,
  Bodyweight: (e) =>
    `Clear enough floor space that you can finish the ${e.name.toLowerCase()} without hitting anything. Brace, then move.`,
  "Smith Machine": (e) =>
    `Set the safeties just below the bottom of your range. The bar path is fixed, so your job is to stay under it, not to steer it.`,
  "Resistance Band": (e) =>
    `Anchor the band so it does not snap back at your face. Start with slack off the band, then do the ${e.name.toLowerCase()}.`,
  Kettlebell: (e) =>
    `Park the bell between your feet or at arm's length, whichever the lift needs. Grip the handle hard, then start the ${e.name.toLowerCase()}.`,
  "EZ Bar": (e) =>
    `Take the angled grip that keeps your wrists quiet. Unrack or deadlift the bar into position, then start the ${e.name.toLowerCase()}.`,
  Other: (e) =>
    `Set the implement so you can finish every rep of the ${e.name.toLowerCase()} without changing your stance.`,
  Cardio: (e) =>
    `Start easy for a minute to confirm the machine or skip rope is stable, then settle into the ${e.name.toLowerCase()}.`,
};

export function fallbackSteps(e: Exercise): string[] {
  const eq = setup[e.equipment] ?? setup.Other;
  const muscle = e.primaryMuscle.toLowerCase();
  return [
    eq(e),
    `Move the load with the ${muscle}. If another muscle takes over, shorten the range until ${e.primaryMuscle.toLowerCase()} is doing the work.`,
    `Control the lowering half. A bounce at the bottom is a missed rep on the ${e.name.toLowerCase()}.`,
    `Stop 1–2 reps before form breaks. Add weight or a harder variation only after every working set looks the same.`,
  ];
}

export function fallbackMistakes(e: Exercise): { mistake: string; fix: string }[] {
  return [
    {
      mistake: `Turning the ${e.name.toLowerCase()} into a momentum drill.`,
      fix: `Slow the first two seconds of the lowering half until the ${e.primaryMuscle.toLowerCase()} stays tense.`,
    },
    {
      mistake: "Cutting the range short to move more load.",
      fix: "Own the longest range you can keep tidy. Load comes after range.",
    },
    {
      mistake: `Letting the ${e.equipment.toLowerCase()} dictate sloppy setup.`,
      fix: "Reset stance, grip and brace before every set, not after the first ugly rep.",
    },
  ];
}

export function fallbackSetsReps(e: Exercise) {
  if (e.muscleGroup === "Cardio") {
    return [{ goal: "Conditioning", sets: "1–3", reps: "8–20 min easy, or 8–12 x 30s hard" }];
  }
  if (e.isCompound) {
    return [
      { goal: "Strength", sets: "3–5", reps: "3–6" },
      { goal: "Size", sets: "3–4", reps: "6–10" },
    ];
  }
  return [
    { goal: "Size", sets: "3–4", reps: "8–15" },
    { goal: "Pump / finishers", sets: "2–3", reps: "12–20" },
  ];
}
