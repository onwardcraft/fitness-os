import { router } from "expo-router";
import type { ExperienceLevel } from "@fitness-os/shared";
import { Screen, ProgressDots, Heading, Subtext, ChoiceCard, BigButton } from "@/components/ui";
import { useOnboardingStore } from "@/features/onboarding/store";

const OPTIONS: { value: ExperienceLevel; title: string; subtitle: string }[] = [
  { value: "beginner", title: "Beginner", subtitle: "New or returning (< 6 months)" },
  { value: "intermediate", title: "Intermediate", subtitle: "6 months – 2 years" },
  { value: "advanced", title: "Advanced", subtitle: "2+ years consistent" },
];

export default function ExperienceScreen() {
  const { draft, patch } = useOnboardingStore();

  return (
    <Screen scroll>
      <ProgressDots count={13} active={1} onBack={() => router.back()} />
      <Heading>Your experience?</Heading>
      <Subtext>Sets your starting weights and progression speed.</Subtext>
      {OPTIONS.map((o) => (
        <ChoiceCard
          key={o.value}
          title={o.title}
          subtitle={o.subtitle}
          selected={draft.experienceLevel === o.value}
          onPress={() => patch({ experienceLevel: o.value })}
        />
      ))}
      <BigButton
        label="Continue →"
        disabled={!draft.experienceLevel}
        onPress={() => router.push("/(onboarding)/about-you")}
      />
    </Screen>
  );
}
