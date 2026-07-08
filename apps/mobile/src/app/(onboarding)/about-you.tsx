import { useEffect } from "react";
import { View } from "react-native";
import { router } from "expo-router";
import { ageFromBirthDate, birthDateFromAge, type Sex } from "@fitness-os/shared";
import { Screen, ProgressDots, Heading, Subtext, TextField, Chip, BigButton, SectionTitle } from "@/components/ui";
import { useOnboardingStore } from "@/features/onboarding/store";

export default function AboutYouScreen() {
  const { draft, patch } = useOnboardingStore();

  const age = draft.birthDate ? ageFromBirthDate(draft.birthDate) : undefined;

  // The fields below render placeholder text ("27", "178", "78") that reads
  // as a filled-in value — seed those defaults into the store so Continue
  // isn't disabled behind fields that only *look* complete (same fix as
  // activity.tsx's sleep/water defaults).
  useEffect(() => {
    const seed: Parameters<typeof patch>[0] = {};
    if (!draft.birthDate) seed.birthDate = birthDateFromAge(27);
    if (!draft.heightCm) seed.heightCm = 178;
    if (!draft.weightKg) seed.weightKg = 78;
    if (Object.keys(seed).length > 0) patch(seed);
  }, []);

  const canContinue =
    !!draft.sex && !!age && age >= 13 && age <= 100 && !!draft.heightCm && !!draft.weightKg;

  return (
    <Screen
      scroll
      footer={<BigButton label="Continue →" disabled={!canContinue} onPress={() => router.push("/(onboarding)/training-location")} />}
    >
      <ProgressDots count={13} active={2} onBack={() => router.back()} />
      <Heading>Your numbers</Heading>
      <Subtext>We calculate calories & macros from these — accurately, this time.</Subtext>

      <SectionTitle>Sex</SectionTitle>
      <View style={{ flexDirection: "row", gap: 8, marginBottom: 16 }}>
        {(["male", "female"] as Sex[]).map((v) => (
          <Chip key={v} label={v === "male" ? "Male" : "Female"} selected={draft.sex === v} onPress={() => patch({ sex: v })} />
        ))}
      </View>

      <TextField
        label="Age"
        value={age ? String(age) : ""}
        onChangeText={(t) => {
          const n = Number(t);
          patch({ birthDate: t && Number.isFinite(n) ? birthDateFromAge(n) : undefined });
        }}
        keyboardType="number-pad"
        placeholder="27"
        maxLength={3}
      />
      <TextField
        label={`Height (${draft.unitsLength ?? "cm"})`}
        value={draft.heightCm ? String(draft.heightCm) : ""}
        onChangeText={(t) => patch({ heightCm: Number(t) || undefined })}
        keyboardType="decimal-pad"
        placeholder="178"
      />
      <TextField
        label={`Current weight (${draft.unitsWeight ?? "kg"})`}
        value={draft.weightKg ? String(draft.weightKg) : ""}
        onChangeText={(t) => patch({ weightKg: Number(t) || undefined })}
        keyboardType="decimal-pad"
        placeholder="78"
      />

      <SectionTitle>Units</SectionTitle>
      <View style={{ flexDirection: "row", gap: 8, marginBottom: 20 }}>
        <Chip label="kg / cm" selected={draft.unitsWeight === "kg"} onPress={() => patch({ unitsWeight: "kg", unitsLength: "cm" })} />
        <Chip label="lb / in" selected={draft.unitsWeight === "lb"} onPress={() => patch({ unitsWeight: "lb", unitsLength: "in" })} />
      </View>

    </Screen>
  );
}
