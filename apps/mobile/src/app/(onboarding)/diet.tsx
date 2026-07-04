import { View } from "react-native";
import { router } from "expo-router";
import type { DietaryPreference, DietaryRestriction } from "@fitness-os/shared";
import { Screen, ProgressDots, Heading, Subtext, ChoiceCard, Chip, BigButton, SectionTitle } from "@/components/ui";
import { useOnboardingStore } from "@/features/onboarding/store";

const PREFS: { value: DietaryPreference; title: string }[] = [
  { value: "omnivore", title: "Omnivore" },
  { value: "vegetarian", title: "Vegetarian" },
  { value: "vegan", title: "Vegan" },
  { value: "pescatarian", title: "Pescatarian" },
  { value: "halal", title: "Halal" },
  { value: "kosher", title: "Kosher" },
];

const RESTRICTIONS: { value: DietaryRestriction; label: string }[] = [
  { value: "gluten", label: "Gluten" },
  { value: "dairy", label: "Dairy" },
  { value: "nuts", label: "Nuts" },
  { value: "shellfish", label: "Shellfish" },
  { value: "eggs", label: "Eggs" },
  { value: "soy", label: "Soy" },
];

export default function DietScreen() {
  const { draft, patch } = useOnboardingStore();
  const restrictions = draft.dietaryRestrictions ?? [];

  const toggleRestriction = (v: DietaryRestriction) =>
    patch({ dietaryRestrictions: restrictions.includes(v) ? restrictions.filter((r) => r !== v) : [...restrictions, v] });

  return (
    <Screen scroll>
      <ProgressDots count={13} active={7} onBack={() => router.back()} />
      <Heading>How do you eat?</Heading>
      <Subtext>Shapes what shows up when you log food later.</Subtext>

      {PREFS.map((p) => (
        <ChoiceCard
          key={p.value}
          title={p.title}
          selected={draft.dietaryPreference === p.value}
          onPress={() => patch({ dietaryPreference: p.value })}
        />
      ))}

      <SectionTitle>Avoid</SectionTitle>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 8 }}>
        {RESTRICTIONS.map((r) => (
          <Chip key={r.value} label={r.label} selected={restrictions.includes(r.value)} onPress={() => toggleRestriction(r.value)} />
        ))}
      </View>

      <BigButton
        label="Continue →"
        disabled={!draft.dietaryPreference}
        onPress={() => router.push("/(onboarding)/activity")}
      />
    </Screen>
  );
}
