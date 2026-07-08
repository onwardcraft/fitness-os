import { View } from "react-native";
import { router } from "expo-router";
import type { InjuryFlag } from "@fitness-os/shared";
import { Screen, ProgressDots, Heading, Subtext, Chip, BigButton } from "@/components/ui";
import { useOnboardingStore } from "@/features/onboarding/store";

const OPTIONS: { value: InjuryFlag; label: string }[] = [
  { value: "shoulder", label: "Shoulder" },
  { value: "lower_back", label: "Lower back" },
  { value: "knee", label: "Knee" },
  { value: "wrist", label: "Wrist" },
  { value: "hip", label: "Hip" },
  { value: "other", label: "Other" },
];

export default function InjuriesScreen() {
  const { draft, patch } = useOnboardingStore();
  const flags = draft.injuryFlags ?? [];

  const toggle = (v: InjuryFlag) =>
    patch({ injuryFlags: flags.includes(v) ? flags.filter((f) => f !== v) : [...flags, v] });

  return (
    <Screen
      scroll
      footer={<BigButton label="Continue →" onPress={() => router.push("/(onboarding)/diet")} />}
    >
      <ProgressDots count={13} active={6} onBack={() => router.back()} />
      <Heading>Any injuries or limitations?</Heading>
      <Subtext>We'll avoid exercises that could aggravate these. Skip if none apply.</Subtext>

      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 20 }}>
        <Chip label="None" selected={flags.length === 0} onPress={() => patch({ injuryFlags: [] })} />
        {OPTIONS.map((o) => (
          <Chip key={o.value} label={o.label} selected={flags.includes(o.value)} onPress={() => toggle(o.value)} />
        ))}
      </View>

    </Screen>
  );
}
