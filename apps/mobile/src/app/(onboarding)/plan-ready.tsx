import { useState } from "react";
import { router } from "expo-router";
import { OnboardingAnswersSchema, type OnboardingAnswersInput } from "@fitness-os/shared";
import { Screen, ProgressDots, Heading, Subtext, ChoiceCard, BigButton } from "@/components/ui";
import { useOnboardingStore } from "@/features/onboarding/store";
import { apiPost } from "@/lib/api";

export default function PlanReadyScreen() {
  const { draft, planResult, reset } = useOnboardingStore();
  const variants = planResult?.variants ?? [];
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [applying, setApplying] = useState(false);

  const onConfirm = async () => {
    const parsed = OnboardingAnswersSchema.safeParse(draft);
    const variant = variants[selectedIndex];
    if (!parsed.success || !variant) return;
    setApplying(true);
    try {
      await apiPost("/api/onboarding/apply", {
        answers: parsed.data as OnboardingAnswersInput,
        daysPerWeek: variant.daysPerWeek,
      });
      reset();
      router.replace("/(tabs)/today");
    } finally {
      setApplying(false);
    }
  };

  return (
    <Screen
      scroll
      footer={
        <BigButton
          label={`Start with ${variants[selectedIndex]?.name ?? "this plan"} →`}
          disabled={variants.length === 0}
          loading={applying}
          onPress={onConfirm}
        />
      }
    >
      <ProgressDots count={13} active={12} onBack={() => router.back()} />
      <Heading>Your plan is ready 🔥</Heading>
      <Subtext>Pick one — you can swap anytime.</Subtext>

      {variants.map((v, i) => (
        <ChoiceCard
          key={v.splitType + v.daysPerWeek}
          title={v.name}
          subtitle={`${v.daysPerWeek}x/week · ${v.days.map((d) => d.name).join(", ")}`}
          selected={selectedIndex === i}
          onPress={() => setSelectedIndex(i)}
        />
      ))}

    </Screen>
  );
}
