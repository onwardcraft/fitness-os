import { router } from "expo-router";
import type { TrainingLocation } from "@fitness-os/shared";
import { Screen, ProgressDots, Heading, Subtext, ChoiceCard, BigButton } from "@/components/ui";
import { useOnboardingStore } from "@/features/onboarding/store";

const OPTIONS: { value: TrainingLocation; title: string; subtitle: string }[] = [
  { value: "gym", title: "At a gym", subtitle: "Full equipment available" },
  { value: "home", title: "At home", subtitle: "We'll match your home kit" },
  { value: "both", title: "Both", subtitle: "Switch per session" },
];

export default function TrainingLocationScreen() {
  const { draft, patch } = useOnboardingStore();

  return (
    <Screen scroll>
      <ProgressDots count={13} active={3} onBack={() => router.back()} />
      <Heading>Where will you train?</Heading>
      <Subtext>This decides which exercises your plan uses.</Subtext>
      {OPTIONS.map((o) => (
        <ChoiceCard
          key={o.value}
          title={o.title}
          subtitle={o.subtitle}
          selected={draft.trainingLocation === o.value}
          onPress={() => patch({ trainingLocation: o.value })}
        />
      ))}
      <BigButton
        label="Continue →"
        disabled={!draft.trainingLocation}
        onPress={() => router.push("/(onboarding)/equipment")}
      />
    </Screen>
  );
}
