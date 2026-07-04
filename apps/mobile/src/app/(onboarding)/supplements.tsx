import { View } from "react-native";
import { router } from "expo-router";
import type { SupplementKey } from "@fitness-os/shared";
import { Screen, ProgressDots, Heading, Subtext, Chip, BigButton, GhostButton } from "@/components/ui";
import { useOnboardingStore } from "@/features/onboarding/store";

const OPTIONS: { value: SupplementKey; label: string }[] = [
  { value: "creatine", label: "Creatine" },
  { value: "protein", label: "Protein" },
  { value: "multivitamin", label: "Multivitamin" },
  { value: "omega3", label: "Omega-3" },
  { value: "vitamin_d", label: "Vitamin D" },
  { value: "magnesium", label: "Magnesium" },
  { value: "preworkout", label: "Pre-workout" },
];

export default function SupplementsScreen() {
  const { draft, patch } = useOnboardingStore();
  const selected = draft.supplements ?? [];

  const toggle = (v: SupplementKey) =>
    patch({ supplements: selected.includes(v) ? selected.filter((s) => s !== v) : [...selected, v] });

  return (
    <Screen
      scroll
      footer={
        <>
          <BigButton label="Continue →" onPress={() => router.push("/(onboarding)/notifications")} />
          <GhostButton label="Skip" onPress={() => router.push("/(onboarding)/notifications")} />
        </>
      }
    >
      <ProgressDots count={13} active={9} onBack={() => router.back()} />
      <Heading>What do you take?</Heading>
      <Subtext>We'll add reminders to your daily playbook. Skip if none.</Subtext>

      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 8 }}>
        {OPTIONS.map((o) => (
          <Chip key={o.value} label={o.label} selected={selected.includes(o.value)} onPress={() => toggle(o.value)} />
        ))}
      </View>

    </Screen>
  );
}
