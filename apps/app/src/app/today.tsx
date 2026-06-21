import React from "react";
import { View, Text, StyleSheet, ScrollView, ActivityIndicator, Pressable } from "react-native";
import { Redirect, router } from "expo-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "../lib/api";
import { useAuth } from "../lib/auth";
import { Card, H1, H2, Muted, Button, NavBar } from "../lib/ui";
import { c, sp, radius } from "../lib/theme";

function motivation(pct: number): string {
  if (pct >= 100) return "Perfect day! 🏆 Untouchable.";
  if (pct >= 80) return "Crushing it 🔥 Keep this up.";
  if (pct >= 60) return "Solid day 💪 Finish strong.";
  if (pct >= 40) return "Good momentum — a few more boxes to go.";
  if (pct > 0) return "Slow start — knock out the next one.";
  return "Let's get the first check in. ☀️";
}

export default function Today() {
  const { user, loading } = useAuth();
  const qc = useQueryClient();
  const tl = useQuery({ queryKey: ["timeline"], queryFn: () => api("/api/timeline"), enabled: !!user });

  const check = useMutation({
    mutationFn: ({ id, date, completed }: { id: string; date: string; completed: boolean }) =>
      api("/api/timeline/check", { method: "POST", body: { routineItemId: id, date, completed } }),
    onMutate: async ({ id, completed }) => {
      await qc.cancelQueries({ queryKey: ["timeline"] });
      const prev = qc.getQueryData<any>(["timeline"]);
      if (prev) {
        const timeline = prev.timeline.map((i: any) => (i.id === id ? { ...i, done: completed } : i));
        const done = timeline.filter((i: any) => i.done).length;
        qc.setQueryData(["timeline"], { ...prev, timeline, score: { done, total: timeline.length, pct: Math.round((done / timeline.length) * 100) } });
      }
      return { prev };
    },
    onError: (_e, _v, ctx) => ctx?.prev && qc.setQueryData(["timeline"], ctx.prev),
    onSettled: () => qc.invalidateQueries({ queryKey: ["timeline"] }),
  });

  const start = useMutation({
    mutationFn: () => api("/api/sessions", { method: "POST", body: {} }),
    onSuccess: () => router.push("/workout"),
  });

  if (loading) return <Spin />;
  if (!user) return <Redirect href="/login" />;
  const d: any = tl.data;

  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <NavBar />
      <ScrollView contentContainerStyle={styles.wrap}>
        <View style={styles.inner}>
          <H1>Good day, {user.name.split(" ")[0]}</H1>
          {tl.isLoading || !d ? (
            <Spin />
          ) : (
            <>
              <Muted>{d.date} · your plan for today</Muted>

              {/* Score */}
              <Card style={styles.scoreCard}>
                <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
                  <View>
                    <Text style={styles.scoreLabel}>Today's score</Text>
                    <Text style={styles.scoreBig}>
                      {d.score.done}<Text style={styles.scoreSlash}> / {d.score.total}</Text>
                    </Text>
                    <Text style={styles.motivation}>{motivation(d.score.pct)}</Text>
                  </View>
                  <ScoreRing pct={d.score.pct} />
                </View>
              </Card>

              {/* Timeline */}
              {d.timeline.map((item: any) => (
                <TimelineRow
                  key={item.id}
                  item={item}
                  date={d.date}
                  onToggle={(completed) => item.type !== "workout" && check.mutate({ id: item.id, date: d.date, completed })}
                  onWorkout={() => {
                    if (item.workout?.sessionId || item.workout?.sessionCompleted) router.push("/workout");
                    else start.mutate();
                  }}
                />
              ))}
            </>
          )}
        </View>
      </ScrollView>
    </View>
  );
}

function TimelineRow({ item, date, onToggle, onWorkout }: { item: any; date: string; onToggle: (b: boolean) => void; onWorkout: () => void }) {
  const isWorkout = item.type === "workout";
  return (
    <View style={styles.row}>
      <View style={styles.timeCol}>
        <Text style={styles.time}>{item.time}</Text>
        <View style={[styles.dot, item.done && styles.dotDone]} />
      </View>
      <Card style={{ flex: 1, marginBottom: sp.sm }}>
        <Pressable
          onPress={() => (isWorkout ? onWorkout() : onToggle(!item.done))}
          style={{ flexDirection: "row", alignItems: "center" }}
        >
          <Text style={styles.emoji}>{item.emoji}</Text>
          <View style={{ flex: 1 }}>
            <Text style={[styles.title, item.done && styles.titleDone]}>{item.title}</Text>
            {isWorkout && item.workout && !item.workout.isRestDay && (
              <Muted>{item.workout.sessionCompleted ? "Completed ✓" : item.workout.sessionId ? "In progress — tap to resume" : "Tap to start"}</Muted>
            )}
            {isWorkout && item.workout?.isRestDay && <Muted>Rest & recover</Muted>}
          </View>
          {!isWorkout ? (
            <Pressable onPress={() => onToggle(!item.done)} style={[styles.check, item.done && styles.checkOn]}>
              <Text style={{ color: item.done ? "#fff" : c.muted, fontWeight: "800" }}>✓</Text>
            </Pressable>
          ) : (
            <Text style={styles.chev}>›</Text>
          )}
        </Pressable>

        {isWorkout && item.workout && !item.workout.isRestDay && (
          <View style={{ marginTop: sp.sm }}>
            {item.workout.exercises.map((e: any) => {
              const full = e.completedSets >= e.targetSets;
              const partial = e.completedSets > 0 && !full;
              const col = full ? c.green : partial ? c.amber : c.muted;
              return (
                <View key={e.exerciseId} style={styles.exRow}>
                  <View style={[styles.exDot, { backgroundColor: col }]} />
                  <Text style={{ color: c.text, flex: 1 }}>{e.name}</Text>
                  <Text style={{ color: col, fontWeight: "700" }}>
                    {e.completedSets}/{e.targetSets} sets
                  </Text>
                </View>
              );
            })}
            <View style={{ marginTop: sp.sm }}>
              <Button
                title={item.workout.sessionCompleted ? "Review workout" : item.workout.sessionId ? "▶ Resume workout" : "▶ Start workout"}
                variant={item.workout.sessionCompleted ? "ghost" : "green"}
                onPress={onWorkout}
              />
            </View>
          </View>
        )}
      </Card>
    </View>
  );
}

function ScoreRing({ pct }: { pct: number }) {
  const col = pct >= 80 ? c.green : pct >= 50 ? c.primary : c.amber;
  return (
    <View style={[styles.ring, { borderColor: col }]}>
      <Text style={[styles.ringText, { color: col }]}>{pct}%</Text>
    </View>
  );
}

function Spin() {
  return <View style={{ padding: sp.xxl, alignItems: "center" }}><ActivityIndicator color={c.primary} /></View>;
}

const styles = StyleSheet.create({
  wrap: { padding: sp.lg, alignItems: "center" },
  inner: { width: "100%", maxWidth: 640 },
  scoreCard: { marginTop: sp.lg, backgroundColor: c.card2 },
  scoreLabel: { color: c.muted, fontWeight: "600", fontSize: 13 },
  scoreBig: { color: c.text, fontSize: 40, fontWeight: "900", marginTop: sp.xs },
  scoreSlash: { color: c.muted, fontSize: 22, fontWeight: "700" },
  motivation: { color: c.text, marginTop: sp.xs, fontSize: 14 },
  ring: { width: 86, height: 86, borderRadius: 43, borderWidth: 6, alignItems: "center", justifyContent: "center" },
  ringText: { fontSize: 20, fontWeight: "900" },
  row: { flexDirection: "row", alignItems: "stretch" },
  timeCol: { width: 56, alignItems: "center" },
  time: { color: c.muted, fontSize: 12, fontWeight: "700", marginTop: sp.md },
  dot: { width: 10, height: 10, borderRadius: 5, backgroundColor: c.border, marginTop: sp.xs },
  dotDone: { backgroundColor: c.green },
  emoji: { fontSize: 22, marginRight: sp.md },
  title: { color: c.text, fontWeight: "700", fontSize: 15 },
  titleDone: { color: c.muted, textDecorationLine: "line-through" },
  check: { width: 40, height: 40, borderRadius: radius.sm, borderWidth: 1, borderColor: c.border, alignItems: "center", justifyContent: "center" },
  checkOn: { backgroundColor: c.green, borderColor: c.green },
  chev: { color: c.muted, fontSize: 28, fontWeight: "300" },
  exRow: { flexDirection: "row", alignItems: "center", paddingVertical: sp.xs, borderTopWidth: 1, borderTopColor: c.border },
  exDot: { width: 8, height: 8, borderRadius: 4, marginRight: sp.sm },
});
