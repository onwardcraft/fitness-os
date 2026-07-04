import { View, Text, StyleSheet, ScrollView } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { useQuery } from "@tanstack/react-query";
import { HeaderPage, Screen, Chip } from "@/components/ui";
import { Icon } from "@/components/icons";
import { useExerciseDetail } from "@/features/training/api";
import { apiGet } from "@/lib/api";
import { color, font, radius, spacing } from "@/lib/theme";

export default function ExerciseDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data } = useExerciseDetail(id);
  const { data: overloadData } = useQuery({
    queryKey: ["exercise", id, "overload"],
    queryFn: () => apiGet<{ overload: { bestWeightKg: number | null; est1RmKg: number | null } | null }>(
      `/api/exercises/${id}/overload`,
    ),
    enabled: !!id,
  });
  const exercise = data?.exercise;
  const overload = overloadData?.overload;

  if (!exercise) return <Screen><HeaderPage title="Exercise" onBack={() => router.back()} /></Screen>;

  return (
    <Screen>
      <HeaderPage title={exercise.name} onBack={() => router.back()} />
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={s.hero}>
          <Icon name="dumbbell" color={color.faint} size={48} />
        </View>
        <Text style={s.name}>{exercise.name}</Text>
        <View style={{ flexDirection: "row", gap: 8, marginTop: 10, marginBottom: 20 }}>
          <Chip label={exercise.category} selected />
          <Chip label={exercise.movementPattern.replace(/_/g, " ")} />
        </View>

        <Text style={s.sectionTitle}>How to</Text>
        <Text style={s.body}>{exercise.instructions}</Text>

        {overload?.bestWeightKg ? (
          <>
            <Text style={s.sectionTitle}>Your best</Text>
            <View style={s.prRow}>
              <Icon name="trophy" color={color.amber} size={18} />
              <Text style={s.prText}>
                {overload.bestWeightKg}kg · Est. 1RM {overload.est1RmKg?.toFixed(0)}kg
              </Text>
            </View>
          </>
        ) : null}
      </ScrollView>
    </Screen>
  );
}

const s = StyleSheet.create({
  hero: {
    height: 150,
    borderRadius: radius.md,
    backgroundColor: color.card,
    borderWidth: 1,
    borderColor: color.line,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: spacing.md,
  },
  name: { fontFamily: font.display, fontSize: 22, color: color.text },
  sectionTitle: { fontFamily: font.bodyBold, fontSize: 15, color: color.text, marginBottom: 8 },
  body: { fontFamily: font.body, fontSize: 13, color: color.sub, lineHeight: 20, marginBottom: 20 },
  prRow: { flexDirection: "row", alignItems: "center", gap: 8, backgroundColor: color.card, borderWidth: 1, borderColor: color.line, borderRadius: radius.sm, padding: 13 },
  prText: { fontFamily: font.bodySemibold, fontSize: 13, color: color.text },
});
