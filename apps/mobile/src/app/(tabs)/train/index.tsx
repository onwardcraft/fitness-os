import { View, Text, StyleSheet, ActivityIndicator, ScrollView, Pressable } from "react-native";
import { router } from "expo-router";
import { Screen, Heading, Subtext, SmallButton, GhostButton, Reveal } from "@/components/ui";
import { Icon } from "@/components/icons";
import { useActiveProgram, useActiveSession, useStartSession, useWorkoutHistory } from "@/features/training/api";
import { ApiError } from "@/lib/api";
import { color, font, glow, radius, spacing } from "@/lib/theme";

export default function TrainHome() {
  const { data: programData, isLoading: loadingProgram, isError: programError, error, refetch } = useActiveProgram();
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

  if (programError) {
    const isAuthError = error instanceof ApiError && error.status === 401;
    return (
      <Screen>
        <View style={{ flex: 1, alignItems: "center", justifyContent: "center", gap: spacing.md, paddingHorizontal: spacing.xl }}>
          <Icon name="alert" color={color.rose} size={28} />
          <Text style={s.errorTitle}>{isAuthError ? "You've been signed out" : "Couldn't load your program"}</Text>
          <Text style={s.errorSub}>
            {isAuthError ? "Log back in to keep training." : "Check your connection and try again."}
          </Text>
          {isAuthError ? (
            <SmallButton label="Log in" onPress={() => router.replace("/(auth)/log-in")} />
          ) : (
            <GhostButton label="Try again" onPress={() => refetch()} />
          )}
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
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 8 }}>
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
            <View style={s.activeBannerIcon}>
              <Icon name="dumbbell" color={color.accent} size={18} />
            </View>
            <Text style={s.activeBannerText}>Workout in progress — tap to resume</Text>
            <Icon name="chevron" color={color.accent} size={16} />
          </Pressable>
        ) : null}

        <Text style={s.sectionTitle}>Program days</Text>
        {program?.days.map((day, dayIndex) => {
          const done = completedDayIds.has(day.id);
          const isNext = !done && !activeSession && program.days.slice(0, dayIndex).every((d) => completedDayIds.has(d.id));
          return (
            <Reveal key={day.id} index={dayIndex} style={s.dayGroup}>
              <View style={[s.dayCard, isNext && s.dayCardNext]}>
                <View style={[s.dayIcon, isNext && s.dayIconNext]}>
                  <Icon name={done ? "check" : "dumbbell"} color={done ? color.teal : isNext ? color.accent : color.sub} size={18} />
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
                    accessibilityRole="button"
                    accessibilityLabel={`Swap ${ex.exerciseName}`}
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
            </Reveal>
          );
        })}

        <Text style={s.sectionTitle}>History</Text>
        {(historyData?.sessions ?? []).slice(0, 5).map((sess: any, i: number) => (
          <Reveal key={sess.id} index={i} style={s.historyRow}>
            <Icon name="check" color={color.teal} size={16} />
            <Text style={s.historyText}>
              {new Date(sess.startedAt).toLocaleDateString()} · {Math.round((sess.durationSec ?? 0) / 60)} min ·{" "}
              {sess.totalVolumeKg?.toFixed(0) ?? 0}kg
            </Text>
          </Reveal>
        ))}
      </ScrollView>
    </Screen>
  );
}

const s = StyleSheet.create({
  errorTitle: { fontFamily: font.bodyBold, fontSize: 16, color: color.text, textAlign: "center" },
  errorSub: { fontFamily: font.body, fontSize: 13, color: color.sub, textAlign: "center" },
  headRow: { flexDirection: "row", alignItems: "flex-start", gap: 12 },
  kicker: { fontFamily: font.bodySemibold, fontSize: 11, color: color.accent, letterSpacing: 1, textTransform: "uppercase" },
  sectionTitle: { fontFamily: font.bodyBold, fontSize: 15, color: color.text, marginTop: spacing.xl, marginBottom: spacing.md },
  activeBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: color.card3,
    borderWidth: 1,
    borderColor: color.lineLite,
    borderRadius: radius.md,
    padding: spacing.lg,
    marginTop: spacing.lg,
    ...glow(color.accent, { opacity: 0.16, radius: 26, y: 10 }),
  },
  activeBannerIcon: { width: 36, height: 36, borderRadius: 11, backgroundColor: "rgba(255,122,61,0.14)", alignItems: "center", justifyContent: "center" },
  activeBannerText: { fontFamily: font.bodyBold, fontSize: 13.5, color: color.text, flex: 1 },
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
  dayCardNext: { backgroundColor: color.card3, borderColor: color.lineLite, ...glow(color.accent, { opacity: 0.1, radius: 20, y: 8 }) },
  dayIcon: { width: 36, height: 36, borderRadius: 11, backgroundColor: color.card2, alignItems: "center", justifyContent: "center" },
  dayIconNext: { backgroundColor: "rgba(255,122,61,0.14)" },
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
