import { View, Text, StyleSheet, Pressable } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { HeaderPage, Screen } from "@/components/ui";
import { Icon } from "@/components/icons";
import { useExerciseAlternatives } from "@/features/training/api";
import { apiPost } from "@/lib/api";
import { color, font, radius, spacing } from "@/lib/theme";

export default function SwapExercise() {
  const { exerciseId, dayExerciseId } = useLocalSearchParams<{ exerciseId: string; dayExerciseId?: string }>();
  const { data } = useExerciseAlternatives(exerciseId);
  const qc = useQueryClient();

  const swap = useMutation({
    mutationFn: (newExerciseId: string) =>
      apiPost(`/api/programs/day-exercises/${dayExerciseId}`, { exerciseId: newExerciseId }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["program", "active"] });
      qc.invalidateQueries({ queryKey: ["session", "active"] });
      router.back();
    },
  });

  const matching = (data?.alternatives ?? []).filter((a) => a.matchesEquipment);
  const unavailable = (data?.alternatives ?? []).filter((a) => !a.matchesEquipment);

  return (
    <Screen scroll>
      <HeaderPage title="Swap exercise" onBack={() => router.back()} />
      <Text style={s.subtitle}>
        Alternatives for <Text style={{ color: color.text, fontFamily: font.bodyBold }}>{data?.current.name}</Text> —
        filtered to your gym ✦
      </Text>

      {matching.map((a) => (
        <Pressable key={a.id} style={s.row} onPress={() => dayExerciseId && swap.mutate(a.id)}>
          <View style={s.icon}>
            <Icon name="dumbbell" color={color.accent} size={16} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={s.name}>{a.name}</Text>
            <Text style={s.meta}>{a.category} · matches your gym ✦</Text>
          </View>
        </Pressable>
      ))}

      {unavailable.length > 0 ? (
        <>
          <Text style={s.sectionTitle}>Unavailable with your equipment</Text>
          {unavailable.map((a) => (
            <View key={a.id} style={[s.row, { opacity: 0.4 }]}>
              <View style={s.icon}>
                <Icon name="dumbbell" color={color.faint} size={16} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={s.name}>{a.name}</Text>
                <Text style={s.meta}>Toggle the equipment on in Settings → Equipment</Text>
              </View>
            </View>
          ))}
        </>
      ) : null}
    </Screen>
  );
}

const s = StyleSheet.create({
  subtitle: { fontFamily: font.body, fontSize: 13, color: color.sub, marginBottom: spacing.lg, lineHeight: 19 },
  sectionTitle: { fontFamily: font.bodyBold, fontSize: 13, color: color.text, marginTop: spacing.lg, marginBottom: spacing.sm },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: color.card,
    borderWidth: 1,
    borderColor: color.line,
    borderRadius: radius.sm,
    padding: 13,
    marginBottom: 8,
  },
  icon: { width: 36, height: 36, borderRadius: 11, backgroundColor: "rgba(255,122,61,0.14)", alignItems: "center", justifyContent: "center" },
  name: { fontFamily: font.bodyBold, fontSize: 13.5, color: color.text },
  meta: { fontFamily: font.body, fontSize: 11, color: color.faint, marginTop: 1 },
});
