import { View, Text, StyleSheet } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { HeaderPage, Screen } from "@/components/ui";
import { useProgram } from "@/features/training/api";
import { color, font, radius, spacing } from "@/lib/theme";

export default function ProgramDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data } = useProgram(id);
  const program = data?.program;

  return (
    <Screen scroll>
      <HeaderPage title={program?.name ?? "Program"} onBack={() => router.back()} />
      {program?.days.map((day) => (
        <View key={day.id} style={s.dayCard}>
          <Text style={s.dayName}>{day.name}</Text>
          {day.exercises.map((ex) => (
            <View key={ex.id} style={s.exRow}>
              <Text style={s.exName}>{ex.exerciseName}</Text>
              <Text style={s.exMeta}>
                {ex.targetSets} × {ex.targetRepLow}-{ex.targetRepHigh}
              </Text>
            </View>
          ))}
        </View>
      ))}
    </Screen>
  );
}

const s = StyleSheet.create({
  dayCard: {
    backgroundColor: color.card,
    borderWidth: 1,
    borderColor: color.line,
    borderRadius: radius.md,
    padding: spacing.lg,
    marginBottom: 12,
  },
  dayName: { fontFamily: font.bodyBold, fontSize: 15, color: color.text, marginBottom: 10 },
  exRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 9,
    borderTopWidth: 1,
    borderTopColor: color.line,
  },
  exName: { fontFamily: font.bodyMedium, fontSize: 13.5, color: color.sub, flex: 1 },
  exMeta: { fontFamily: font.bodySemibold, fontSize: 12.5, color: color.faint },
});
