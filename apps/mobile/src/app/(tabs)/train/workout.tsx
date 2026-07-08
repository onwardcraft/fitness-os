import { useState } from "react";
import { View, Text, StyleSheet, ScrollView, TextInput, ActivityIndicator, Pressable } from "react-native";
import { router } from "expo-router";
import { Screen, BigButton, HeaderPage } from "@/components/ui";
import { Icon } from "@/components/icons";
import { useActiveSession, useLogSet, useFinishSession, type SessionExerciseLog, type SetLog } from "@/features/training/api";
import { color, font, radius, spacing } from "@/lib/theme";

function SetRow({
  index,
  set,
  targetRepLow,
  targetRepHigh,
  targetWeightKg,
  onComplete,
}: {
  index: number;
  set?: SetLog;
  targetRepLow: number;
  targetRepHigh: number;
  targetWeightKg: number | null;
  onComplete: (weightKg: number, reps: number) => void;
}) {
  const [weight, setWeight] = useState(String(set?.weightKg ?? targetWeightKg ?? ""));
  const [reps, setReps] = useState(String(set?.reps ?? targetRepLow ?? ""));
  const completed = set?.isCompleted ?? false;

  return (
    <View style={[s.setRow, completed && s.setRowDone]}>
      <View style={s.setIndexBadge}>
        <Text style={s.setIndexText}>{index + 1}</Text>
      </View>
      <TextInput
        style={s.setInput}
        value={weight}
        onChangeText={setWeight}
        keyboardType="decimal-pad"
        editable={!completed}
        placeholder="kg"
        placeholderTextColor={color.faint}
      />
      <TextInput
        style={s.setInput}
        value={reps}
        onChangeText={setReps}
        keyboardType="number-pad"
        editable={!completed}
        placeholder={`${targetRepLow}-${targetRepHigh}`}
        placeholderTextColor={color.faint}
      />
      <Pressable
        style={[s.checkBtn, completed && s.checkBtnDone]}
        disabled={completed}
        onPress={() => {
          if (weight && reps) onComplete(Number(weight), Number(reps));
        }}
      >
        <Icon name="check" size={13} color={completed ? color.onAccent : color.faint} />
      </Pressable>
    </View>
  );
}

function ExercisePanel({ log, sessionId }: { log: SessionExerciseLog; sessionId: string }) {
  const logSet = useLogSet();
  const rows = Array.from({ length: log.targetSets }).map((_, i) => log.sets.find((s) => s.setIndex === i));

  return (
    <View style={s.exercisePanel}>
      <Text style={s.exerciseName}>{log.exerciseName}</Text>
      <Text style={s.exerciseMeta}>
        {log.targetSets} × {log.targetRepLow}-{log.targetRepHigh} · rest {log.targetRestSec}s
      </Text>
      <View style={{ marginTop: spacing.md }}>
        {rows.map((set, i) => (
          <SetRow
            key={i}
            index={i}
            set={set}
            targetRepLow={log.targetRepLow}
            targetRepHigh={log.targetRepHigh}
            targetWeightKg={log.targetWeightKg}
            onComplete={(weightKg, reps) => {
              logSet.mutate({ sessionId, exerciseLogId: log.id, setIndex: i, weightKg, reps, isCompleted: true });
              router.push({ pathname: "/(tabs)/train/rest", params: { seconds: String(log.targetRestSec) } });
            }}
          />
        ))}
      </View>
    </View>
  );
}

export default function Workout() {
  const { data, isLoading } = useActiveSession();
  const finishSession = useFinishSession();
  const session = data?.session;

  if (isLoading) {
    return (
      <Screen>
        <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
          <ActivityIndicator color={color.accent} />
        </View>
      </Screen>
    );
  }

  if (!session) {
    return (
      <Screen>
        <HeaderPage title="Workout" onBack={() => router.back()} />
        <Text style={{ color: color.sub, fontFamily: font.body }}>No active workout. Start one from Train.</Text>
      </Screen>
    );
  }

  const onFinish = async () => {
    const result = await finishSession.mutateAsync({ sessionId: session.id, status: "completed" });
    router.replace({
      pathname: "/(tabs)/train/summary",
      params: { sessionId: session.id, recommendations: JSON.stringify(result.recommendations) },
    });
  };

  return (
    <Screen footer={<BigButton label="Finish workout →" onPress={onFinish} loading={finishSession.isPending} />}>
      <HeaderPage title="Workout" onBack={() => router.back()} />
      <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 16 }}>
        {session.exerciseLogs.map((log) => (
          <ExercisePanel key={log.id} log={log} sessionId={session.id} />
        ))}
      </ScrollView>
    </Screen>
  );
}

const s = StyleSheet.create({
  exercisePanel: {
    backgroundColor: color.card,
    borderWidth: 1,
    borderColor: color.line,
    borderRadius: radius.md,
    padding: spacing.lg,
    marginBottom: spacing.md,
  },
  exerciseName: { fontFamily: font.display, fontSize: 18, color: color.text },
  exerciseMeta: { fontFamily: font.body, fontSize: 12, color: color.faint, marginTop: 3 },
  setRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: color.card2,
    borderRadius: 13,
    padding: 10,
    marginBottom: 8,
  },
  setRowDone: { opacity: 0.6 },
  setIndexBadge: { width: 26, height: 26, borderRadius: 8, backgroundColor: color.bg, alignItems: "center", justifyContent: "center" },
  setIndexText: { fontFamily: font.bodyBold, fontSize: 12, color: color.sub },
  setInput: {
    flex: 1,
    fontFamily: font.bodySemibold,
    fontSize: 14,
    color: color.text,
    backgroundColor: color.bg,
    borderRadius: 10,
    paddingVertical: 8,
    paddingHorizontal: 10,
    textAlign: "center",
  },
  checkBtn: {
    width: 30,
    height: 30,
    borderRadius: 9,
    borderWidth: 2,
    borderColor: color.line,
    alignItems: "center",
    justifyContent: "center",
  },
  checkBtnDone: { backgroundColor: color.accent, borderColor: color.accent },
});
