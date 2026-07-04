import { View, Text, StyleSheet, ScrollView, Pressable } from "react-native";
import { router } from "expo-router";
import { Screen, Heading, Subtext } from "@/components/ui";
import { Icon } from "@/components/icons";
import { useNutritionDay } from "@/features/nutrition/api";
import { color, font, radius, spacing } from "@/lib/theme";

const MEAL_LABELS: Record<string, string> = { breakfast: "Breakfast", lunch: "Lunch", dinner: "Dinner", snack: "Snack" };

export default function NutritionDay() {
  const { data } = useNutritionDay();
  const targets = data?.targets;
  const consumed = data?.consumed ?? { calories: 0, proteinG: 0, carbsG: 0, fatG: 0 };
  const caloriesLeft = targets ? Math.max(0, targets.calories - consumed.calories) : null;

  return (
    <Screen>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 100 }}>
        <View style={s.hero}>
          <Text style={s.heroLabel}>Calories left</Text>
          <Text style={s.heroBig}>{caloriesLeft ?? "—"}</Text>
          <Text style={s.heroSub}>
            {Math.round(consumed.calories)} of {targets?.calories ?? "—"} kcal eaten
          </Text>
        </View>

        <View style={s.macroRow}>
          <View style={s.macroCard}>
            <Text style={s.macroLabel}>Protein</Text>
            <Text style={s.macroValue}>
              {Math.round(consumed.proteinG)}
              <Text style={s.macroTarget}>/{targets?.proteinG ?? "—"}g</Text>
            </Text>
          </View>
          <View style={s.macroCard}>
            <Text style={s.macroLabel}>Carbs</Text>
            <Text style={s.macroValue}>
              {Math.round(consumed.carbsG)}
              <Text style={s.macroTarget}>/{targets?.carbsG ?? "—"}g</Text>
            </Text>
          </View>
          <View style={s.macroCard}>
            <Text style={s.macroLabel}>Fat</Text>
            <Text style={s.macroValue}>
              {Math.round(consumed.fatG)}
              <Text style={s.macroTarget}>/{targets?.fatG ?? "—"}g</Text>
            </Text>
          </View>
        </View>

        <View style={s.sectionHead}>
          <Text style={s.sectionTitle}>Today's meals</Text>
          <Pressable onPress={() => router.push("/(tabs)/nutrition/search")}>
            <Text style={s.addLink}>+ Add</Text>
          </Pressable>
        </View>

        <Pressable style={s.waterRow} onPress={() => router.push("/(tabs)/nutrition/water")}>
          <Icon name="drop" color={color.blue} size={16} />
          <Text style={s.waterText}>Hydration</Text>
          <Icon name="chevron" color={color.faint} size={16} />
        </Pressable>

        {(data?.meals ?? []).map((meal) => (
          <View key={meal.id} style={s.mealCard}>
            <Text style={s.mealType}>{MEAL_LABELS[meal.mealType] ?? meal.mealType}</Text>
            {meal.entries.map((entry) => (
              <View key={entry.id} style={s.entryRow}>
                <Text style={s.entryName}>
                  {entry.foodName} × {entry.quantity}
                </Text>
                <Text style={s.entryCals}>{Math.round(entry.calories)}</Text>
              </View>
            ))}
          </View>
        ))}
      </ScrollView>
    </Screen>
  );
}

const s = StyleSheet.create({
  hero: {
    borderRadius: radius.lg,
    padding: spacing.xl,
    backgroundColor: color.accent,
    marginBottom: spacing.md,
  },
  heroLabel: { fontFamily: font.bodyMedium, fontSize: 12, color: color.onAccent, opacity: 0.75 },
  heroBig: { fontFamily: font.display, fontSize: 42, color: color.onAccent, marginVertical: 4, letterSpacing: -1 },
  heroSub: { fontFamily: font.bodyMedium, fontSize: 12, color: color.onAccent, opacity: 0.8 },
  macroRow: { flexDirection: "row", gap: 9, marginBottom: spacing.md },
  macroCard: { flex: 1, backgroundColor: color.card, borderWidth: 1, borderColor: color.line, borderRadius: radius.sm, padding: 13 },
  macroLabel: { fontFamily: font.bodyMedium, fontSize: 11, color: color.faint },
  macroValue: { fontFamily: font.display, fontSize: 19, color: color.text, marginTop: 4 },
  macroTarget: { fontFamily: font.bodyMedium, fontSize: 12, color: color.faint },
  waterRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: color.card,
    borderWidth: 1,
    borderColor: color.line,
    borderRadius: radius.sm,
    padding: 13,
    marginBottom: spacing.md,
  },
  waterText: { flex: 1, fontFamily: font.bodySemibold, fontSize: 13, color: color.text },
  sectionHead: { flexDirection: "row", justifyContent: "space-between", alignItems: "baseline", marginTop: spacing.lg, marginBottom: spacing.md },
  sectionTitle: { fontFamily: font.bodyBold, fontSize: 15, color: color.text },
  addLink: { fontFamily: font.bodySemibold, fontSize: 12, color: color.accent },
  mealCard: { backgroundColor: color.card, borderWidth: 1, borderColor: color.line, borderRadius: radius.sm, padding: 13, marginBottom: 8 },
  mealType: { fontFamily: font.bodyBold, fontSize: 13, color: color.text, marginBottom: 6 },
  entryRow: { flexDirection: "row", justifyContent: "space-between", paddingVertical: 4 },
  entryName: { fontFamily: font.bodyMedium, fontSize: 12.5, color: color.sub, flex: 1 },
  entryCals: { fontFamily: font.bodySemibold, fontSize: 12.5, color: color.text },
});
