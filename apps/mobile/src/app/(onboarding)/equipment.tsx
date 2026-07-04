import { View } from "react-native";
import { router } from "expo-router";
import type { EquipmentKey } from "@fitness-os/shared";
import { Screen, ProgressDots, Heading, Subtext, ToggleRow, EquipmentCard, BigButton, SectionTitle } from "@/components/ui";
import { useOnboardingStore } from "@/features/onboarding/store";

const GYM_ITEMS: { key: EquipmentKey; title: string; subtitle?: string }[] = [
  { key: "barbell", title: "Barbell & plates", subtitle: "Bench, OHP, squat, deadlift" },
  { key: "dumbbells", title: "Dumbbells", subtitle: "Up to 40kg" },
  { key: "kettlebells", title: "Kettlebells" },
  { key: "bench", title: "Adjustable bench" },
  { key: "cable_machine", title: "Cable machine", subtitle: "Pulldowns, rows, flyes" },
  { key: "leg_press", title: "Leg press" },
  { key: "smith_machine", title: "Smith machine" },
  { key: "pec_deck", title: "Pec deck" },
  { key: "pull_up_bar", title: "Pull-up bar" },
  { key: "ez_bar", title: "EZ curl bar", subtitle: "Curls, skullcrushers" },
  { key: "trap_bar", title: "Trap bar", subtitle: "Hex-bar deadlifts" },
  { key: "landmine", title: "Landmine attachment", subtitle: "Press, rows" },
  { key: "dip_station", title: "Dip station", subtitle: "Parallel bars" },
];

const HOME_ITEMS: { key: EquipmentKey; title: string; subtitle?: string }[] = [
  { key: "dumbbells", title: "Dumbbells", subtitle: "Adjustable" },
  { key: "resistance_bands", title: "Resistance bands" },
  { key: "pull_up_bar", title: "Pull-up bar", subtitle: "Doorway" },
  { key: "kettlebells", title: "Kettlebell" },
  { key: "bench", title: "Bench" },
  { key: "dip_station", title: "Dip bars", subtitle: "Stand or doorway" },
  { key: "suspension_trainer", title: "Suspension trainer", subtitle: "TRX-style straps" },
  { key: "medicine_ball", title: "Medicine ball" },
  { key: "ab_wheel", title: "Ab wheel" },
];

export default function EquipmentScreen() {
  const { draft, patch } = useOnboardingStore();
  const showGym = draft.trainingLocation === "gym" || draft.trainingLocation === "both";
  const showHome = draft.trainingLocation === "home" || draft.trainingLocation === "both";

  const gymEquipment = draft.gymEquipment ?? [];
  const homeEquipment = draft.homeEquipment ?? [];

  const toggleGym = (key: EquipmentKey) =>
    patch({ gymEquipment: gymEquipment.includes(key) ? gymEquipment.filter((k) => k !== key) : [...gymEquipment, key] });
  const toggleHome = (key: EquipmentKey) =>
    patch({ homeEquipment: homeEquipment.includes(key) ? homeEquipment.filter((k) => k !== key) : [...homeEquipment, key] });

  const canContinue = (!showGym || gymEquipment.length > 0) && (!showHome || homeEquipment.length > 0);

  return (
    <Screen
      scroll
      footer={<BigButton label="Continue →" disabled={!canContinue} onPress={() => router.push("/(onboarding)/frequency")} />}
    >
      <ProgressDots count={13} active={4} onBack={() => router.back()} />
      <Heading>What's your gear?</Heading>
      <Subtext>Toggle off anything missing — we'll never program an exercise you can't do.</Subtext>

      {showGym ? (
        <>
          <SectionTitle>Gym equipment</SectionTitle>
          {GYM_ITEMS.map((item) => (
            <ToggleRow
              key={item.key}
              title={item.title}
              subtitle={item.subtitle}
              value={gymEquipment.includes(item.key)}
              onChange={() => toggleGym(item.key)}
            />
          ))}
        </>
      ) : null}

      {showHome ? (
        <>
          <SectionTitle>Home equipment</SectionTitle>
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 9, marginBottom: 12 }}>
            {HOME_ITEMS.map((item) => (
              <EquipmentCard
                key={item.key}
                title={item.title}
                subtitle={item.subtitle}
                selected={homeEquipment.includes(item.key)}
                onPress={() => toggleHome(item.key)}
              />
            ))}
          </View>
        </>
      ) : null}

    </Screen>
  );
}
