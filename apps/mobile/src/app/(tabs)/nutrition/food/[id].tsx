import { useState } from "react";
import { View, Text, StyleSheet } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { HeaderPage, Screen, TextField, BigButton, Chip } from "@/components/ui";
import { useFoodDetail, useAddMealEntry, type Meal } from "@/features/nutrition/api";
import { localDateString } from "@/lib/dates";
import { color, font, radius, spacing } from "@/lib/theme";

const MEAL_TYPES: Meal["mealType"][] = ["breakfast", "lunch", "dinner", "snack"];

export default function FoodDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data } = useFoodDetail(id);
  const food = data?.food;
  const [quantity, setQuantity] = useState("1");
  const [mealType, setMealType] = useState<Meal["mealType"]>("lunch");
  const addEntry = useAddMealEntry();

  if (!food) return <Screen><HeaderPage title="Food" onBack={() => router.back()} /></Screen>;

  const qty = Number(quantity) || 0;

  const onAdd = async () => {
    await addEntry.mutateAsync({
      logDate: localDateString(),
      mealType,
      foodId: food.id,
      quantity: qty,
    });
    router.replace("/(tabs)/nutrition");
  };

  return (
    <Screen scroll>
      <HeaderPage title={food.name} onBack={() => router.back()} />
      <View style={s.hero}>
        <Text style={s.heroLabel}>Per {food.servingSize}{food.servingUnit}</Text>
        <Text style={s.heroBig}>{Math.round(food.calories)} kcal</Text>
      </View>
      <View style={s.macroRow}>
        <View style={s.macroCard}><Text style={s.macroLabel}>Protein</Text><Text style={s.macroValue}>{food.proteinG}g</Text></View>
        <View style={s.macroCard}><Text style={s.macroLabel}>Carbs</Text><Text style={s.macroValue}>{food.carbsG}g</Text></View>
        <View style={s.macroCard}><Text style={s.macroLabel}>Fat</Text><Text style={s.macroValue}>{food.fatG}g</Text></View>
      </View>

      <Text style={s.sectionTitle}>Meal</Text>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 16 }}>
        {MEAL_TYPES.map((m) => (
          <Chip key={m} label={m[0].toUpperCase() + m.slice(1)} selected={mealType === m} onPress={() => setMealType(m)} />
        ))}
      </View>

      <TextField label={`Servings (× ${food.servingSize}${food.servingUnit})`} value={quantity} onChangeText={setQuantity} keyboardType="decimal-pad" />

      <BigButton label={`Add to ${mealType} →`} onPress={onAdd} loading={addEntry.isPending} disabled={qty <= 0} />
    </Screen>
  );
}

const s = StyleSheet.create({
  hero: { backgroundColor: color.card, borderWidth: 1, borderColor: color.line, borderRadius: radius.md, padding: spacing.lg, marginBottom: spacing.md },
  heroLabel: { fontFamily: font.bodyMedium, fontSize: 11, color: color.faint },
  heroBig: { fontFamily: font.display, fontSize: 26, color: color.text, marginTop: 4 },
  macroRow: { flexDirection: "row", gap: 9, marginBottom: spacing.lg },
  macroCard: { flex: 1, backgroundColor: color.card, borderWidth: 1, borderColor: color.line, borderRadius: radius.sm, padding: 13 },
  macroLabel: { fontFamily: font.bodyMedium, fontSize: 11, color: color.faint },
  macroValue: { fontFamily: font.bodyBold, fontSize: 15, color: color.text, marginTop: 4 },
  sectionTitle: { fontFamily: font.bodyBold, fontSize: 13, color: color.text, marginBottom: 8 },
});
