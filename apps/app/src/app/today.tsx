import React, { useState } from "react";
import { View, Text, StyleSheet, ScrollView, ActivityIndicator, Pressable, TextInput } from "react-native";
import { Redirect, router } from "expo-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "../lib/api";
import { useAuth } from "../lib/auth";
import { Card, H1, H2, Muted, Button, ProgressBar, NavBar } from "../lib/ui";
import { c, sp, radius } from "../lib/theme";

export default function Today() {
  const { user, loading } = useAuth();
  const qc = useQueryClient();
  const [weight, setWeight] = useState("");

  const today = useQuery({ queryKey: ["today"], queryFn: () => api("/api/today"), enabled: !!user });
  const programs = useQuery({ queryKey: ["programs"], queryFn: () => api("/api/programs"), enabled: !!user });

  const startToday = useMutation({
    mutationFn: () => api("/api/sessions", { method: "POST", body: {} }),
    onSuccess: () => router.push("/workout"),
  });
  const startDay = useMutation({
    mutationFn: (dayId: string) => api("/api/sessions", { method: "POST", body: { dayId } }),
    onSuccess: () => router.push("/workout"),
  });
  const addWater = useMutation({
    mutationFn: (amountMl: number) => api("/api/water", { method: "POST", body: { amountMl } }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["today"] }),
  });
  const addWeight = useMutation({
    mutationFn: (kg: number) => api("/api/weight", { method: "POST", body: { weightKg: kg } }),
    onSuccess: () => {
      setWeight("");
      qc.invalidateQueries({ queryKey: ["today"] });
    },
  });

  if (loading) return <Spinner />;
  if (!user) return <Redirect href="/login" />;

  const t: any = today.data;

  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <NavBar />
      <ScrollView contentContainerStyle={styles.wrap}>
        <View style={styles.inner}>
          <H1>Good day, {user.name.split(" ")[0]}</H1>
          {today.isLoading || !t ? (
            <Spinner />
          ) : (
            <>
              <Muted>
                {t.date} · {t.isRestDay ? "Rest day" : t.dayName}
              </Muted>

              {/* Today's workout */}
              <Card style={{ marginTop: sp.lg }}>
                <H2>{t.isRestDay ? "No workout scheduled today" : `Today: ${t.dayName}`}</H2>
                {t.activeSessionId ? (
                  <Button title="▶ Resume workout" variant="green" onPress={() => router.push("/workout")} />
                ) : t.workout.exercises.length > 0 ? (
                  <>
                    {t.workout.exercises.map((e: any) => (
                      <View key={e.exerciseId} style={styles.exRow}>
                        <View style={{ flex: 1 }}>
                          <Text style={styles.exName}>{e.name}</Text>
                          <Muted>
                            {e.targetSets} × {e.targetReps}
                            {e.lastTime ? `  ·  last ${e.lastTime.topWeightKg}kg×${e.lastTime.reps}` : "  ·  no history"}
                          </Muted>
                          {e.recommendation && (
                            <Text style={styles.rec}>💡 {e.recommendation.reason}</Text>
                          )}
                        </View>
                      </View>
                    ))}
                    <View style={{ marginTop: sp.md }}>
                      <Button title="▶ Start workout" onPress={() => startToday.mutate()} />
                    </View>
                  </>
                ) : (
                  <Muted>Pick a session below to train anyway.</Muted>
                )}
              </Card>

              {/* Goals */}
              <Card>
                <H2>Today's goals</H2>
                <Goal label="Calories" g={t.goals.calories} unit="kcal" color={c.amber} />
                <Goal label="Protein" g={t.goals.protein} unit="g" color={c.green} />
                <Goal label="Water" g={t.goals.water} unit="ml" color={c.primary} />
              </Card>

              {/* Quick water */}
              <Card>
                <H2>Quick add water</H2>
                <View style={styles.quickRow}>
                  {[250, 500, 750, 1000].map((ml) => (
                    <Pressable key={ml} style={styles.chip} onPress={() => addWater.mutate(ml)}>
                      <Text style={styles.chipText}>+{ml}ml</Text>
                    </Pressable>
                  ))}
                </View>
              </Card>

              {/* Quick weight */}
              <Card>
                <H2>Log weight</H2>
                <View style={{ flexDirection: "row", gap: sp.sm, alignItems: "center" }}>
                  <TextInput
                    value={weight}
                    onChangeText={setWeight}
                    placeholder={t.summary.latestWeightKg ? String(t.summary.latestWeightKg) : "75.0"}
                    placeholderTextColor={c.muted}
                    keyboardType="decimal-pad"
                    style={styles.weightInput}
                  />
                  <Text style={{ color: c.muted }}>kg</Text>
                  <View style={{ flex: 1 }}>
                    <Button
                      title="Save"
                      onPress={() => weight && addWeight.mutate(parseFloat(weight))}
                      disabled={!weight}
                    />
                  </View>
                </View>
                {t.summary.latestWeightKg && (
                  <Muted style={{ marginTop: sp.sm }}>Latest: {t.summary.latestWeightKg} kg</Muted>
                )}
              </Card>

              {/* Start any session */}
              <Card>
                <H2>Start a session</H2>
                <View style={styles.quickRow}>
                  {(programs.data?.[0]?.days ?? []).map((d: any) => (
                    <Pressable key={d.id} style={styles.dayChip} onPress={() => startDay.mutate(d.id)}>
                      <Text style={styles.chipText}>{d.name}</Text>
                    </Pressable>
                  ))}
                </View>
              </Card>
            </>
          )}
        </View>
      </ScrollView>
    </View>
  );
}

function Goal({ label, g, unit, color }: { label: string; g: { current: number; target: number }; unit: string; color: string }) {
  return (
    <View style={{ marginBottom: sp.md }}>
      <View style={{ flexDirection: "row", justifyContent: "space-between", marginBottom: sp.xs }}>
        <Text style={{ color: c.text, fontWeight: "600" }}>{label}</Text>
        <Text style={{ color: c.muted }}>
          {g.current} / {g.target} {unit}
        </Text>
      </View>
      <ProgressBar value={g.current} target={g.target} color={color} />
    </View>
  );
}

function Spinner() {
  return (
    <View style={{ padding: sp.xxl, alignItems: "center" }}>
      <ActivityIndicator color={c.primary} />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { padding: sp.lg, alignItems: "center" },
  inner: { width: "100%", maxWidth: 640 },
  exRow: { flexDirection: "row", paddingVertical: sp.sm, borderTopWidth: 1, borderTopColor: c.border },
  exName: { color: c.text, fontWeight: "700", fontSize: 15 },
  rec: { color: c.amber, marginTop: sp.xs, fontSize: 13 },
  quickRow: { flexDirection: "row", flexWrap: "wrap", gap: sp.sm },
  chip: { backgroundColor: c.primaryDim, borderRadius: radius.pill, paddingHorizontal: sp.lg, paddingVertical: sp.sm },
  dayChip: { backgroundColor: c.card2, borderWidth: 1, borderColor: c.border, borderRadius: radius.pill, paddingHorizontal: sp.lg, paddingVertical: sp.sm },
  chipText: { color: c.text, fontWeight: "700" },
  weightInput: {
    backgroundColor: c.bg,
    borderWidth: 1,
    borderColor: c.border,
    borderRadius: radius.md,
    paddingHorizontal: sp.md,
    paddingVertical: sp.sm,
    color: c.text,
    width: 100,
  },
});
