import { View, Text, StyleSheet, ActivityIndicator, ScrollView, Pressable } from "react-native";
import { router } from "expo-router";
import { Screen, Heading, Subtext, SmallButton } from "@/components/ui";
import { Icon } from "@/components/icons";
import { useActiveProgram, useActiveSession, useStartSession, useWorkoutHistory } from "@/features/training/api";
import { color, font, radius, spacing } from "@/lib/theme";

export default function TrainHome() {
  const { data: programData, isLoading: loadingProgram } = useActiveProgram();
  const { data: sessionData } = useActiveSession();
  const { data: historyData } = useWorkoutHistory();
  const startSession = useStartSession();

  const program = programData?.program;
  const activeSession = sessionData?.session;

  if (loadingProgram) {
    return (
      <Screen>
        <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
          <ActivityIndicator color={color.accent} />
        </View>
      </Screen>
    );
  }

  const onStart = async (programDayId: string) => {
    if (activeSession) {
      router.push("/(tabs)/train/workout");
      return;
    }
    await startSession.mutateAsync(programDayId);
    router.push("/(tabs)/train/workout");
  };

  const completedDayIds = new Set((historyData?.sessions ?? []).map((s: any) => s.programDayId).filter(Boolean));

  return (
    <Screen>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 100 }}>
        <View style={s.headRow}>
          <View style={{ flex: 1 }}>
            <Text style={s.kicker}>{program?.splitType.replace(/_/g, " ")}</Text>
            <Heading>{program?.name ?? "No active program"}</Heading>
            <Subtext>{program?.daysPerWeek}x/week</Subtext>
          </View>
          <SmallButton label="Programs" variant="ghost" onPress={() => router.push("/(tabs)/train/programs")} />
        </View>

        {activeSession ? (
          <Pressable style={s.activeBanner} onPress={() => router.push("/(tabs)/train/workout")}>
            <Icon name="dumbbell" color={color.onAccent} size={18} />
            <Text style={s.activeBannerText}>Workout in progress — tap to resume</Text>
          </Pressable>
        ) : null}

        <Text style={s.sectionTitle}>Program days</Text>
        {program?.days.map((day) => {
          const done = completedDayIds.has(day.id);
          return (
            <View key={day.id} style={s.dayGroup}>
              <View style={s.dayCard}>
                <View style={s.dayIcon}>
                  <Icon name={done ? "check" : "dumbbell"} color={done ? color.teal : color.accent} size={18} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={s.dayName}>{day.name}</Text>
                  <Text style={s.dayMeta}>{day.exercises.length} exercises</Text>
                </View>
                <SmallButton label="Start" onPress={() => onStart(day.id)} disabled={startSession.isPending} />
              </View>
              {day.exercises.map((ex) => (
                <View key={ex.id} style={s.exerciseRow}>
                  <Text style={s.exerciseRowName}>{ex.exerciseName}</Text>
                  <Text style={s.exerciseRowMeta}>
                    {ex.targetSets} × {ex.targetRepLow}-{ex.targetRepHigh}
                  </Text>
                  <Pressable
                    hitSlop={8}
                    onPress={() =>
                      router.push({
                        pathname: "/(tabs)/train/swap/[exerciseId]",
                        params: { exerciseId: ex.exerciseId, dayExerciseId: ex.id },
                      })
                    }
                  >
                    <Icon name="swap" color={color.faint} size={15} />
                  </Pressable>
                </View>
              ))}
            </View>
          );
        })}

        <Text style={s.sectionTitle}>History</Text>
        {(historyData?.sessions ?? []).slice(0, 5).map((sess: any) => (
          <View key={sess.id} style={s.historyRow}>
            <Icon name="check" color={color.teal} size={16} />
            <Text style={s.historyText}>
              {new Date(sess.startedAt).toLocaleDateString()} · {Math.round((sess.durationSec ?? 0) / 60)} min ·{" "}
              {sess.totalVolumeKg?.toFixed(0) ?? 0}kg
            </Text>
          </View>
        ))}
      </ScrollView>
    </Screen>
  );
}

const s = StyleSheet.create({
  headRow: { flexDirection: "row", alignItems: "flex-start", gap: 12 },
  kicker: { fontFamily: font.bodySemibold, fontSize: 11, color: color.accent, letterSpacing: 1, textTransform: "uppercase" },
  sectionTitle: { fontFamily: font.bodyBold, fontSize: 15, color: color.text, marginTop: spacing.xl, marginBottom: spacing.md },
  activeBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: color.accent,
    borderRadius: radius.md,
    padding: spacing.lg,
    marginTop: spacing.lg,
  },
  activeBannerText: { fontFamily: font.bodyBold, fontSize: 13.5, color: color.onAccent, flex: 1 },
  dayCard: {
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
  dayIcon: { width: 36, height: 36, borderRadius: 11, backgroundColor: color.card2, alignItems: "center", justifyContent: "center" },
  dayName: { fontFamily: font.bodyBold, fontSize: 14, color: color.text },
  dayMeta: { fontFamily: font.body, fontSize: 11, color: color.faint, marginTop: 2 },
  dayGroup: { marginBottom: 14 },
  exerciseRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingVertical: 8,
    paddingHorizontal: 4,
    borderBottomWidth: 1,
    borderBottomColor: color.line,
  },
  exerciseRowName: { flex: 1, fontFamily: font.bodyMedium, fontSize: 12.5, color: color.sub },
  exerciseRowMeta: { fontFamily: font.body, fontSize: 11, color: color.faint },
  historyRow: { flexDirection: "row", alignItems: "center", gap: 10, paddingVertical: 8 },
  historyText: { fontFamily: font.bodyMedium, fontSize: 12.5, color: color.sub },
});
