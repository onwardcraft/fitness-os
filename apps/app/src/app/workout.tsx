import React, { useEffect, useState } from "react";
import { View, Text, StyleSheet, ScrollView, ActivityIndicator, TextInput, Pressable, Alert, Platform } from "react-native";
import { Redirect, router } from "expo-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "../lib/api";
import { useAuth } from "../lib/auth";
import { Card, H1, H2, Muted, Button, NavBar } from "../lib/ui";
import { c, sp, radius } from "../lib/theme";

type Edit = { weightKg: string; reps: string; completed: boolean };

export default function Workout() {
  const { user, loading } = useAuth();
  const qc = useQueryClient();
  const [edits, setEdits] = useState<Record<string, Edit>>({});
  const [notes, setNotes] = useState<Record<string, string>>({});

  const session = useQuery({ queryKey: ["active"], queryFn: () => api("/api/sessions/active"), enabled: !!user });

  // seed local edit state from server sets
  useEffect(() => {
    const s: any = session.data;
    if (!s) return;
    const e: Record<string, Edit> = {};
    const n: Record<string, string> = {};
    for (const ex of s.exercises) {
      n[ex.id] = ex.notes ?? "";
      for (let i = 1; i <= (ex.targetSets ?? 3); i++) {
        const existing = ex.sets.find((x: any) => x.setIndex === i);
        e[`${ex.id}:${i}`] = {
          weightKg: existing?.weightKg != null ? String(existing.weightKg) : "",
          reps: existing?.reps != null ? String(existing.reps) : String(ex.targetReps ?? ""),
          completed: !!existing?.isCompleted,
        };
      }
    }
    setEdits(e);
    setNotes(n);
  }, [session.data]);

  const s: any = session.data;
  const sessionId = s?.session?.id;

  const saveNote = useMutation({
    mutationFn: ({ id, notes }: { id: string; notes: string }) =>
      api(`/api/exercise-logs/${id}`, { method: "PATCH", body: { notes } }),
  });
  const finish = useMutation({
    mutationFn: () => api(`/api/sessions/${sessionId}`, { method: "PATCH", body: { status: "completed", notes: "" } }),
    onSuccess: (data: any) => {
      qc.invalidateQueries({ queryKey: ["today"] });
      qc.invalidateQueries({ queryKey: ["active"] });
      const recs = Object.values(data.recommendations ?? {})
        .filter((r: any) => r.action === "increase")
        .map((r: any) => "• " + r.reason)
        .join("\n");
      const msg = `Volume ${data.totalVolumeKg}kg · ${data.totalSets} sets` + (recs ? `\n\nNext time:\n${recs}` : "");
      if (Platform.OS === "web") window.alert(msg);
      else Alert.alert("Workout complete 💪", msg);
      router.replace("/today");
    },
  });

  if (loading) return <Spinner />;
  if (!user) return <Redirect href="/login" />;

  async function tick(exLogId: string, setIndex: number) {
    const key = `${exLogId}:${setIndex}`;
    const cur = edits[key];
    const completed = !cur.completed;
    setEdits((p) => ({ ...p, [key]: { ...cur, completed } }));
    await api(`/api/sessions/${sessionId}/sets`, {
      method: "POST",
      body: {
        exerciseLogId: exLogId,
        setIndex,
        weightKg: cur.weightKg ? parseFloat(cur.weightKg) : null,
        reps: cur.reps ? parseInt(cur.reps) : null,
        isCompleted: completed,
      },
    });
  }

  function setField(key: string, field: "weightKg" | "reps", v: string) {
    setEdits((p) => ({ ...p, [key]: { ...p[key], [field]: v } }));
  }

  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <NavBar />
      <ScrollView contentContainerStyle={styles.wrap}>
        <View style={styles.inner}>
          {session.isLoading ? (
            <Spinner />
          ) : !s ? (
            <Card>
              <H2>No active workout</H2>
              <Muted>Start one from the Today tab.</Muted>
              <View style={{ marginTop: sp.md }}>
                <Button title="Go to Today" onPress={() => router.replace("/today")} />
              </View>
            </Card>
          ) : (
            <>
              <H1>{s.session.name ?? "Workout"}</H1>
              <Muted>{s.exercises.length} exercises · tap ✓ to complete a set</Muted>

              {s.exercises.map((ex: any) => (
                <Card key={ex.id} style={{ marginTop: sp.md }}>
                  <Text style={styles.exTitle}>{ex.name}</Text>
                  <Muted>Target {ex.targetSets} × {ex.targetReps}</Muted>

                  <View style={styles.headerRow}>
                    <Text style={[styles.hCell, { width: 36 }]}>Set</Text>
                    <Text style={[styles.hCell, { flex: 1 }]}>kg</Text>
                    <Text style={[styles.hCell, { flex: 1 }]}>reps</Text>
                    <Text style={[styles.hCell, { width: 48 }]}>✓</Text>
                  </View>

                  {Array.from({ length: ex.targetSets ?? 3 }, (_, i) => i + 1).map((idx) => {
                    const key = `${ex.id}:${idx}`;
                    const e = edits[key] ?? { weightKg: "", reps: "", completed: false };
                    return (
                      <View key={idx} style={[styles.setRow, e.completed && styles.setRowDone]}>
                        <Text style={[styles.cell, { width: 36, color: c.muted }]}>{idx}</Text>
                        <TextInput
                          value={e.weightKg}
                          onChangeText={(v) => setField(key, "weightKg", v)}
                          placeholder="—"
                          placeholderTextColor={c.muted}
                          keyboardType="decimal-pad"
                          style={[styles.input, { flex: 1 }]}
                        />
                        <TextInput
                          value={e.reps}
                          onChangeText={(v) => setField(key, "reps", v)}
                          placeholder="—"
                          placeholderTextColor={c.muted}
                          keyboardType="number-pad"
                          style={[styles.input, { flex: 1 }]}
                        />
                        <Pressable onPress={() => tick(ex.id, idx)} style={[styles.check, e.completed && styles.checkOn]}>
                          <Text style={{ color: e.completed ? "#fff" : c.muted, fontWeight: "800" }}>✓</Text>
                        </Pressable>
                      </View>
                    );
                  })}

                  <TextInput
                    value={notes[ex.id] ?? ""}
                    onChangeText={(v) => setNotes((p) => ({ ...p, [ex.id]: v }))}
                    onBlur={() => saveNote.mutate({ id: ex.id, notes: notes[ex.id] ?? "" })}
                    placeholder="Note (e.g. felt strong today)"
                    placeholderTextColor={c.muted}
                    style={styles.noteInput}
                  />
                </Card>
              ))}

              <View style={{ marginTop: sp.lg, marginBottom: sp.xxl }}>
                <Button title={finish.isPending ? "Finishing…" : "✅ Finish workout"} variant="green" onPress={() => finish.mutate()} disabled={finish.isPending} />
              </View>
            </>
          )}
        </View>
      </ScrollView>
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
  exTitle: { color: c.text, fontWeight: "800", fontSize: 17 },
  headerRow: { flexDirection: "row", alignItems: "center", gap: sp.sm, marginTop: sp.md, marginBottom: sp.xs },
  hCell: { color: c.muted, fontSize: 12, fontWeight: "700", textAlign: "center" },
  setRow: { flexDirection: "row", alignItems: "center", gap: sp.sm, paddingVertical: sp.xs },
  setRowDone: { backgroundColor: "rgba(34,197,94,0.08)", borderRadius: radius.sm },
  cell: { textAlign: "center" },
  input: {
    backgroundColor: c.bg,
    borderWidth: 1,
    borderColor: c.border,
    borderRadius: radius.sm,
    paddingVertical: sp.sm,
    color: c.text,
    textAlign: "center",
    fontSize: 16,
  },
  check: { width: 48, height: 40, borderRadius: radius.sm, borderWidth: 1, borderColor: c.border, alignItems: "center", justifyContent: "center" },
  checkOn: { backgroundColor: c.green, borderColor: c.green },
  noteInput: {
    backgroundColor: c.bg,
    borderWidth: 1,
    borderColor: c.border,
    borderRadius: radius.sm,
    paddingHorizontal: sp.md,
    paddingVertical: sp.sm,
    color: c.text,
    marginTop: sp.md,
  },
});
