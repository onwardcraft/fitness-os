import { router } from "expo-router";
import type { Goal } from "@fitness-os/shared";
import { Screen, ProgressDots, Heading, Subtext, ChoiceCard, BigButton } from "@/components/ui";
import { useOnboardingStore } from "@/features/onboarding/store";

const OPTIONS: { value: Goal; title: string; subtitle: string }[] = [
  { value: "build_muscle", title: "Build muscle", subtitle: "Hypertrophy · slight surplus" },
  { value: "lose_fat", title: "Lose fat", subtitle: "Cut · calorie deficit" },
  { value: "get_stronger", title: "Get stronger", subtitle: "Powerbuilding · low reps" },
  { value: "recomp", title: "Recomposition", subtitle: "Build muscle, lose fat, slowly" },
  { value: "stay_healthy", title: "Stay healthy", subtitle: "Maintain · feel good" },
];

export default function GoalScreen() {
  const { draft, patch } = useOnboardingStore();

  return (
    <Screen
      scroll
      footer={<BigButton label="Continue →" disabled={!draft.goal} onPress={() => router.push("/(onboarding)/experience")} />}
    >
      <ProgressDots count={13} active={0} />
      <Heading>What's your main goal?</Heading>
      <Subtext>We'll tune your plan, calories and progression around this.</Subtext>
      {OPTIONS.map((o) => (
        <ChoiceCard
          key={o.value}
          title={o.title}
          subtitle={o.subtitle}
          selected={draft.goal === o.value}
          onPress={() => patch({ goal: o.value })}
        />
      ))}
    </Screen>
  );
}
