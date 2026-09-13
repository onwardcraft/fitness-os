import { useState } from "react";
import { View, Text, StyleSheet, ScrollView, TextInput, ActivityIndicator, Pressable } from "react-native";
import { router } from "expo-router";
import { calculatePlateLoadout } from "@fitness-os/shared";
import { Screen, BigButton, HeaderPage } from "@/components/ui";
import { Icon } from "@/components/icons";
import { useActiveSession, useLogSet, useFinishSession, type SessionExerciseLog, type SetLog, type SetType } from "@/features/training/api";
import { color, font, radius, spacing } from "@/lib/theme";

const SET_TYPE_ORDER: SetType[] = ["normal", "drop", "amrap", "failure"];
const SET_TYPE_LABEL: Record<SetType, string> = { normal: "", drop: "D", amrap: "A", failure: "F" };
const SET_TYPE_NAME: Record<SetType, string> = { normal: "normal set", drop: "drop set", amrap: "AMRAP", failure: "to failure" };
const SET_TYPE_COLOR: Record<SetType, string> = { normal: color.line, drop: color.amber, amrap: color.violet, failure: color.rose };

function PlateBreakdown({ weightKg }: { weightKg: number }) {
  const loadout = calculatePlateLoadout(weightKg);
  const label =
    loadout.perSide.length === 0
      ? loadout.achievable
        ? "Bar only (20kg)"
        : `Below the 20kg bar — can't load this low`
      : `${loadout.perSide.join(" · ")} kg per side`;
  return (
    <View style={s.plateRow}>
      <Icon name="target" size={12} color={color.faint} />
      <Text style={s.plateText}>{label}</Text>
      {!loadout.achievable && loadout.perSide.length > 0 ? <Text style={s.plateText}> (nearest: {loadout.totalKg}kg)</Text> : null}
    </View>
  );
}

function SetRow({
  index,
  set,
  targetRepLow,
  targetRepHigh,
  targetWeightKg,
  showPlates,
  onComplete,
}: {
  index: number;
  set?: SetLog;
  targetRepLow: number;
  targetRepHigh: number;
  targetWeightKg: number | null;
  showPlates: boolean;
  onComplete: (weightKg: number, reps: number, setType: SetType) => void;
}) {
  const [weight, setWeight] = useState(String(set?.weightKg ?? targetWeightKg ?? ""));
  const [reps, setReps] = useState(String(set?.reps ?? targetRepLow ?? ""));
  const [setType, setSetType] = useState<SetType>(set?.setType ?? "normal");
  const [plateBreakdownOpen, setPlateBreakdownOpen] = useState(false);
  const completed = set?.isCompleted ?? false;
  const weightNum = Number(weight);

  const cycleSetType = () => {
    if (completed) return;
    const next = SET_TYPE_ORDER[(SET_TYPE_ORDER.indexOf(setType) + 1) % SET_TYPE_ORDER.length];
    setSetType(next);
  };

  return (
    <View style={completed && s.setRowDone}>
      <View style={s.setRow}>
        <Pressable
          style={[s.setIndexBadge, setType !== "normal" && { borderColor: SET_TYPE_COLOR[setType] }]}
          onPress={cycleSetType}
          disabled={completed}
          accessibilityRole="button"
          accessibilityLabel={`Set ${index + 1}, ${SET_TYPE_NAME[setType]}. Double tap to change set type.`}
          hitSlop={6}
        >
          <Text style={[s.setIndexText, setType !== "normal" && { color: SET_TYPE_COLOR[setType] }]}>
            {setType === "normal" ? index + 1 : SET_TYPE_LABEL[setType]}
          </Text>
        </Pressable>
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
        {showPlates && weightNum > 0 ? (
          <Pressable
            style={s.plateToggle}
            onPress={() => setPlateBreakdownOpen((v) => !v)}
            accessibilityLabel={plateBreakdownOpen ? "Hide plate breakdown" : "Show plate breakdown"}
            accessibilityRole="button"
            hitSlop={8}
          >
            <Text style={s.plateToggleText}>Plates</Text>
          </Pressable>
        ) : null}
        <Pressable
          style={[s.checkBtn, completed && s.checkBtnDone]}
          disabled={completed}
          accessibilityLabel={completed ? `Set ${index + 1} completed` : `Complete set ${index + 1}`}
          accessibilityRole="button"
          hitSlop={8}
          onPress={() => {
            if (weight && reps) onComplete(Number(weight), Number(reps), setType);
          }}
        >
          <Icon name="check" size={13} color={completed ? color.onAccent : color.faint} />
        </Pressable>
      </View>
      {plateBreakdownOpen && weightNum > 0 ? <PlateBreakdown weightKg={weightNum} /> : null}
    </View>
  );
}

function ExercisePanel({ log, sessionId }: { log: SessionExerciseLog; sessionId: string }) {
  const logSet = useLogSet();
  const rows = Array.from({ length: log.targetSets }).map((_, i) => log.sets.find((s) => s.setIndex === i));
  // Plate math only means anything for a barbell-loaded lift — showing it on
  // a dumbbell/machine/bodyweight exercise would silently assume a 20kg bar
  // that isn't there.
  const showPlates = log.equipmentRequired.includes("barbell") || log.equipmentRequired.includes("trap_bar");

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
            showPlates={showPlates}
            onComplete={(weightKg, reps, setType) => {
              logSet.mutate({ sessionId, exerciseLogId: log.id, setIndex: i, weightKg, reps, isCompleted: true, setType });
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
    try {
      const result = await finishSession.mutateAsync({ sessionId: session.id, status: "completed" });
      router.replace({
        pathname: "/(tabs)/train/summary",
        params: { sessionId: session.id, recommendations: JSON.stringify(result.recommendations) },
      });
    } catch {
      // Logged sets are already saved individually as they're completed —
      // only the finish/recompute step failed. The mutation's isError state
      // drives the retry banner below; nothing to do here but stay on this
      // screen instead of silently losing the completed workout.
    }
  };

  return (
    <Screen footer={<BigButton label="Finish workout →" onPress={onFinish} loading={finishSession.isPending} />}>
      <HeaderPage title="Workout" onBack={() => router.back()} />
      {finishSession.isError ? (
        <View style={s.errorBanner}>
          <Icon name="alert" size={16} color={color.rose} />
          <Text style={s.errorText}>Couldn't finish the workout — your logged sets are safe. Check your connection and try again.</Text>
          <Pressable onPress={onFinish} hitSlop={8}>
            <Text style={s.retryText}>Retry</Text>
          </Pressable>
        </View>
      ) : null}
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
  setIndexBadge: {
    width: 30,
    height: 30,
    borderRadius: 9,
    backgroundColor: color.bg,
    borderWidth: 2,
    borderColor: "transparent",
    alignItems: "center",
    justifyContent: "center",
  },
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
  // 44x44 real box, not a 30x30 box relying on hitSlop — hitSlop isn't
  // forwarded on react-native-web, and this is the single most-repeated tap
  // in the app.
  checkBtn: {
    width: 44,
    height: 44,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: color.line,
    alignItems: "center",
    justifyContent: "center",
  },
  checkBtnDone: { backgroundColor: color.accent, borderColor: color.accent },
  plateToggle: { paddingHorizontal: 10, paddingVertical: 8 },
  plateToggleText: { fontFamily: font.bodySemibold, fontSize: 11, color: color.sub },
  plateRow: { flexDirection: "row", alignItems: "center", gap: 6, paddingHorizontal: 4, marginTop: -2, marginBottom: 8 },
  plateText: { fontFamily: font.bodyMedium, fontSize: 11.5, color: color.faint },
  errorBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: color.card2,
    borderWidth: 1,
    borderColor: color.rose,
    borderRadius: radius.sm,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  errorText: { flex: 1, fontFamily: font.body, fontSize: 12.5, color: color.text },
  retryText: { fontFamily: font.bodyBold, fontSize: 13, color: color.rose },
});
