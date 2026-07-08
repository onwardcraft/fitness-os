import { useEffect } from "react";
import { router } from "expo-router";
import type { ActivityLevel } from "@fitness-os/shared";
import { waterGoalMlFromBodyweight } from "@fitness-os/shared";
import { Screen, ProgressDots, Heading, Subtext, ChoiceCard, TextField, BigButton, SectionTitle } from "@/components/ui";
import { useOnboardingStore } from "@/features/onboarding/store";

const LEVELS: { value: ActivityLevel; title: string; subtitle: string }[] = [
  { value: "sedentary", title: "Sedentary", subtitle: "Desk job, little walking" },
  { value: "light", title: "Lightly active", subtitle: "Some walking, light chores" },
  { value: "moderate", title: "Moderately active", subtitle: "On your feet a lot" },
  { value: "very_active", title: "Very active", subtitle: "Physical job or high daily activity" },
];

export default function ActivityScreen() {
  const { draft, patch } = useOnboardingStore();

  // Seed the displayed defaults into the store so the fields the user sees
  // pre-filled (8h sleep, ~35ml/kg water) actually count — otherwise Continue
  // stays disabled behind a field that looks complete.
  useEffect(() => {
    const seed: Parameters<typeof patch>[0] = {};
    if (!draft.sleepGoalMin) seed.sleepGoalMin = 8 * 60;
    if (!draft.waterGoalMl) {
      seed.waterGoalMl = draft.weightKg ? waterGoalMlFromBodyweight(draft.weightKg) : 2500;
    }
    if (Object.keys(seed).length > 0) patch(seed);
  }, [draft.weightKg]);

  const canContinue = !!draft.activityLevel && !!draft.sleepGoalMin && !!draft.waterGoalMl;

  return (
    <Screen
      scroll
      footer={<BigButton label="Continue →" disabled={!canContinue} onPress={() => router.push("/(onboarding)/supplements")} />}
    >
      <ProgressDots count={13} active={8} onBack={() => router.back()} />
      <Heading>Activity & recovery</Heading>
      <Subtext>How active are you outside of training?</Subtext>

      {LEVELS.map((l) => (
        <ChoiceCard
          key={l.value}
          title={l.title}
          subtitle={l.subtitle}
          selected={draft.activityLevel === l.value}
          onPress={() => patch({ activityLevel: l.value })}
        />
      ))}

      <SectionTitle>Sleep target</SectionTitle>
      <TextField
        label="Hours per night"
        value={draft.sleepGoalMin ? String(draft.sleepGoalMin / 60) : "8"}
        onChangeText={(t) => patch({ sleepGoalMin: Math.round((Number(t) || 8) * 60) })}
        keyboardType="decimal-pad"
      />

      <SectionTitle>Water target</SectionTitle>
      <TextField
        label="Liters per day"
        value={draft.waterGoalMl ? (draft.waterGoalMl / 1000).toFixed(1) : ""}
        onChangeText={(t) => patch({ waterGoalMl: Math.round((Number(t) || 0) * 1000) })}
        keyboardType="decimal-pad"
      />

    </Screen>
  );
}
