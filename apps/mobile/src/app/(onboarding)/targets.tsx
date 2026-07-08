import { useEffect, useState } from "react";
import { View, Text, ActivityIndicator, StyleSheet } from "react-native";
import { router, type Href } from "expo-router";
import { OnboardingAnswersSchema, type OnboardingAnswersInput } from "@fitness-os/shared";
import { Screen, ProgressDots, Heading, Subtext, BigButton, GhostButton } from "@/components/ui";
import { Icon } from "@/components/icons";
import { useOnboardingStore, type PlanResult } from "@/features/onboarding/store";
import { apiPost } from "@/lib/api";
import { color, font, radius, spacing } from "@/lib/theme";

// Maps a failed Zod field path back to the onboarding screen that collects
// it, so the error state can send the user to the exact step to fix rather
// than a generic "go back".
const FIELD_TO_SCREEN: Record<string, { label: string; route: Href }> = {
  goal: { label: "Goal", route: "/(onboarding)/goal" },
  experienceLevel: { label: "Experience", route: "/(onboarding)/experience" },
  sex: { label: "About you", route: "/(onboarding)/about-you" },
  birthDate: { label: "About you", route: "/(onboarding)/about-you" },
  heightCm: { label: "About you", route: "/(onboarding)/about-you" },
  weightKg: { label: "About you", route: "/(onboarding)/about-you" },
  trainingLocation: { label: "Training location", route: "/(onboarding)/training-location" },
  gymEquipment: { label: "Gear", route: "/(onboarding)/equipment" },
  homeEquipment: { label: "Gear", route: "/(onboarding)/equipment" },
  frequencyDaysPerWeek: { label: "Frequency", route: "/(onboarding)/frequency" },
  sessionDurationMin: { label: "Frequency", route: "/(onboarding)/frequency" },
  restDayPreference: { label: "Frequency", route: "/(onboarding)/frequency" },
  injuryFlags: { label: "Injuries", route: "/(onboarding)/injuries" },
  dietaryPreference: { label: "Diet", route: "/(onboarding)/diet" },
  dietaryRestrictions: { label: "Diet", route: "/(onboarding)/diet" },
  activityLevel: { label: "Activity", route: "/(onboarding)/activity" },
  sleepGoalMin: { label: "Activity", route: "/(onboarding)/activity" },
  waterGoalMl: { label: "Activity", route: "/(onboarding)/activity" },
  supplements: { label: "Supplements", route: "/(onboarding)/supplements" },
};

export default function TargetsScreen() {
  const { draft, setPlanResult } = useOnboardingStore();
  const [status, setStatus] = useState<"loading" | "error" | "ready">("loading");
  const [result, setResult] = useState<PlanResult | null>(null);
  const [errorStep, setErrorStep] = useState<{ label: string; route: Href } | null>(null);

  useEffect(() => {
    const parsed = OnboardingAnswersSchema.safeParse(draft);
    if (!parsed.success) {
      const firstIssuePath = String(parsed.error.issues[0]?.path[0] ?? "");
      setErrorStep(FIELD_TO_SCREEN[firstIssuePath] ?? null);
      setStatus("error");
      return;
    }
    apiPost<PlanResult>("/api/onboarding/plan", parsed.data as OnboardingAnswersInput)
      .then((r) => {
        setResult(r);
        setPlanResult(r);
        setStatus("ready");
      })
      .catch(() => setStatus("error"));
  }, []);

  return (
    <Screen
      scroll
      footer={
        status !== "error" ? (
          <BigButton label="Continue →" disabled={status !== "ready"} onPress={() => router.push("/(onboarding)/plan-ready")} />
        ) : undefined
      }
    >
      <ProgressDots count={13} active={11} onBack={() => router.back()} />
      <Heading>Your targets</Heading>
      <Subtext>Calculated from your numbers — you can fine-tune later.</Subtext>

      {status === "loading" ? (
        <View style={{ paddingVertical: 40, alignItems: "center" }}>
          <ActivityIndicator color={color.accent} />
        </View>
      ) : status === "error" ? (
        <View style={s.errorCard}>
          <View style={s.errorIcon}>
            <Icon name="alert" color={color.rose} size={22} />
          </View>
          <Text style={s.errorTitle}>Something's missing</Text>
          <Text style={s.errorBody}>
            {errorStep
              ? `We couldn't build your plan — head back to "${errorStep.label}" and double-check that step.`
              : "We couldn't build your plan — go back and double-check your earlier answers."}
          </Text>
          <GhostButton
            label={errorStep ? `Fix "${errorStep.label}"` : "Go back"}
            onPress={() => (errorStep ? router.push(errorStep.route) : router.back())}
          />
        </View>
      ) : (
        <View style={s.card}>
          <Text style={s.calories}>{result?.targets.calories} kcal/day</Text>
          <View style={s.macroRow}>
            <View style={s.macroCol}>
              <Text style={s.macroLabel}>Protein</Text>
              <Text style={s.macroValue}>{result?.targets.proteinG}g</Text>
            </View>
            <View style={s.macroCol}>
              <Text style={s.macroLabel}>Carbs</Text>
              <Text style={s.macroValue}>{result?.targets.carbsG}g</Text>
            </View>
            <View style={s.macroCol}>
              <Text style={s.macroLabel}>Fat</Text>
              <Text style={s.macroValue}>{result?.targets.fatG}g</Text>
            </View>
          </View>
        </View>
      )}

    </Screen>
  );
}

const s = StyleSheet.create({
  card: {
    backgroundColor: color.card,
    borderWidth: 1,
    borderColor: color.line,
    borderRadius: 22,
    padding: 18,
    marginBottom: 16,
  },
  calories: { fontFamily: font.display, fontSize: 30, color: color.accent, marginBottom: 14 },
  macroRow: { flexDirection: "row", justifyContent: "space-between" },
  macroCol: { alignItems: "center" },
  macroLabel: { fontFamily: font.bodyMedium, fontSize: 11, color: color.faint, marginBottom: 4 },
  macroValue: { fontFamily: font.bodyBold, fontSize: 18, color: color.text },
  errorCard: {
    alignItems: "center",
    backgroundColor: color.card,
    borderWidth: 1,
    borderColor: color.line,
    borderRadius: radius.lg,
    padding: spacing.xl,
    marginBottom: spacing.lg,
    gap: 6,
  },
  errorIcon: {
    width: 44,
    height: 44,
    borderRadius: 99,
    backgroundColor: "rgba(255,157,166,0.12)",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 4,
  },
  errorTitle: { fontFamily: font.bodyBold, fontSize: 16, color: color.text },
  errorBody: { fontFamily: font.body, fontSize: 13, color: color.sub, textAlign: "center", lineHeight: 19, marginBottom: 10 },
});
