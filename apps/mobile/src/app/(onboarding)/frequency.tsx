import { View } from "react-native";
import { router } from "expo-router";
import { Screen, ProgressDots, Heading, Subtext, ChoiceCard, Chip, BigButton, SectionTitle } from "@/components/ui";
import { useOnboardingStore } from "@/features/onboarding/store";

const DAYS: { value: 3 | 4 | 5 | 6; title: string; subtitle: string }[] = [
  { value: 3, title: "3 days", subtitle: "Full body · great for busy weeks" },
  { value: 4, title: "4 days", subtitle: "Upper / lower split" },
  { value: 5, title: "5 days", subtitle: "Push / pull / legs + extras" },
  { value: 6, title: "6 days", subtitle: "Advanced PPL" },
];

const DURATIONS: { value: 30 | 45 | 60 | 90; label: string }[] = [
  { value: 30, label: "30 min" },
  { value: 45, label: "45 min" },
  { value: 60, label: "60 min" },
  { value: 90, label: "90+ min" },
];

export default function FrequencyScreen() {
  const { draft, patch } = useOnboardingStore();
  const canContinue = !!draft.frequencyDaysPerWeek && !!draft.sessionDurationMin;

  return (
    <Screen
      scroll
      footer={<BigButton label="Continue →" disabled={!canContinue} onPress={() => router.push("/(onboarding)/injuries")} />}
    >
      <ProgressDots count={13} active={5} onBack={() => router.back()} />
      <Heading>How many days a week?</Heading>
      <Subtext>Be honest — consistency beats intensity.</Subtext>

      {DAYS.map((d) => (
        <ChoiceCard
          key={d.value}
          title={d.title}
          subtitle={d.subtitle}
          selected={draft.frequencyDaysPerWeek === d.value}
          onPress={() => patch({ frequencyDaysPerWeek: d.value })}
        />
      ))}

      <SectionTitle>Session length</SectionTitle>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 16 }}>
        {DURATIONS.map((d) => (
          <Chip
            key={d.value}
            label={d.label}
            selected={draft.sessionDurationMin === d.value}
            onPress={() => patch({ sessionDurationMin: d.value })}
          />
        ))}
      </View>

      <SectionTitle>Rest days</SectionTitle>
      <View style={{ flexDirection: "row", gap: 8, marginBottom: 8 }}>
        <Chip
          label="Spread evenly"
          selected={draft.restDayPreference === "spread_evenly"}
          onPress={() => patch({ restDayPreference: "spread_evenly" })}
        />
        <Chip
          label="Weekend off"
          selected={draft.restDayPreference === "weekend"}
          onPress={() => patch({ restDayPreference: "weekend" })}
        />
      </View>

    </Screen>
  );
}
