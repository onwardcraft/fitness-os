import React, { useState } from "react";
import { View, Text, StyleSheet, ScrollView, ActivityIndicator, TextInput, Pressable } from "react-native";
import { Redirect } from "expo-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "../lib/api";
import { useAuth } from "../lib/auth";
import { Card, H1, H2, Muted, ProgressBar, NavBar } from "../lib/ui";
import { c, sp, radius } from "../lib/theme";

const MEALS = ["breakfast", "lunch", "dinner", "snack"] as const;

export default function Nutrition() {
  const { user, loading } = useAuth();
  const qc = useQueryClient();
  const [q, setQ] = useState("");
  const [meal, setMeal] = useState<(typeof MEALS)[number]>("breakfast");

  const day = useQuery({ queryKey: ["nutrition"], queryFn: () => api("/api/nutrition/day"), enabled: !!user });
  const foods = useQuery({ queryKey: ["foods", q], queryFn: () => api(`/api/foods${q ? `?q=${encodeURIComponent(q)}` : ""}`), enabled: !!user });

  const today = new Date().toISOString().slice(0, 10);
  const addEntry = useMutation({
    mutationFn: (foodItemId: string) =>
      api("/api/nutrition/entries", { method: "POST", body: { date: (day.data as any)?.date ?? today, mealType: meal, foodItemId, quantity: 1 } }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["nutrition"] }),
  });

  if (loading) return <Spin />;
  if (!user) return <Redirect href="/login" />;
  const d: any = day.data;

  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <NavBar />
      <ScrollView contentContainerStyle={styles.wrap}>
        <View style={styles.inner}>
          <H1>Nutrition</H1>
          {!d ? (
            <Spin />
          ) : (
            <Card style={{ marginTop: sp.md }}>
              <H2>Today's macros</H2>
              <Macro label="Calories" cur={Math.round(d.totals.calories)} tgt={d.targets.calories} unit="kcal" color={c.amber} />
              <Macro label="Protein" cur={Math.round(d.totals.proteinG)} tgt={d.targets.proteinG} unit="g" color={c.green} />
              <Macro label="Carbs" cur={Math.round(d.totals.carbsG)} tgt={d.targets.carbsG} unit="g" color={c.primary} />
              <Macro label="Fat" cur={Math.round(d.totals.fatG)} tgt={d.targets.fatG} unit="g" color={c.red} />
            </Card>
          )}

          <Card>
            <H2>Log food</H2>
            <View style={styles.mealRow}>
              {MEALS.map((m) => (
                <Pressable key={m} onPress={() => setMeal(m)} style={[styles.mealChip, meal === m && styles.mealChipOn]}>
                  <Text style={{ color: meal === m ? "#fff" : c.muted, fontWeight: "700", fontSize: 13 }}>{m}</Text>
                </Pressable>
              ))}
            </View>
            <TextInput
              value={q}
              onChangeText={setQ}
              placeholder="Search foods (chicken, oats, whey…)"
              placeholderTextColor={c.muted}
              style={styles.search}
            />
            {(foods.data ?? []).slice(0, 12).map((f: any) => (
              <Pressable key={f.id} style={styles.foodRow} onPress={() => addEntry.mutate(f.id)}>
                <View style={{ flex: 1 }}>
                  <Text style={{ color: c.text, fontWeight: "600" }}>{f.name}</Text>
                  <Muted>
                    {Math.round(f.calories)} kcal · {f.proteinG}P {f.carbsG}C {f.fatG}F / {f.servingSize}{f.servingUnit}
                  </Muted>
                </View>
                <Text style={styles.add}>+ {meal}</Text>
              </Pressable>
            ))}
          </Card>

          {d && d.entries.length > 0 && (
            <Card>
              <H2>Logged today</H2>
              {d.entries.map((e: any) => (
                <View key={e.id} style={styles.entryRow}>
                  <Text style={{ color: c.text }}>{e.foodName}</Text>
                  <Muted>{Math.round(e.calories)} kcal · {Math.round(e.proteinG)}g P · {e.mealType}</Muted>
                </View>
              ))}
            </Card>
          )}
        </View>
      </ScrollView>
    </View>
  );
}

function Macro({ label, cur, tgt, unit, color }: { label: string; cur: number; tgt?: number; unit: string; color: string }) {
  return (
    <View style={{ marginBottom: sp.md }}>
      <View style={{ flexDirection: "row", justifyContent: "space-between", marginBottom: sp.xs }}>
        <Text style={{ color: c.text, fontWeight: "600" }}>{label}</Text>
        <Text style={{ color: c.muted }}>{cur}{tgt ? ` / ${tgt}` : ""} {unit}</Text>
      </View>
      <ProgressBar value={cur} target={tgt ?? cur} color={color} />
    </View>
  );
}

function Spin() {
  return <View style={{ padding: sp.xxl, alignItems: "center" }}><ActivityIndicator color={c.primary} /></View>;
}

const styles = StyleSheet.create({
  wrap: { padding: sp.lg, alignItems: "center" },
  inner: { width: "100%", maxWidth: 640 },
  mealRow: { flexDirection: "row", gap: sp.sm, marginBottom: sp.md, flexWrap: "wrap" },
  mealChip: { backgroundColor: c.card2, borderRadius: radius.pill, paddingHorizontal: sp.md, paddingVertical: sp.xs },
  mealChipOn: { backgroundColor: c.primary },
  search: { backgroundColor: c.bg, borderWidth: 1, borderColor: c.border, borderRadius: radius.md, paddingHorizontal: sp.md, paddingVertical: sp.md, color: c.text, marginBottom: sp.sm },
  foodRow: { flexDirection: "row", alignItems: "center", paddingVertical: sp.sm, borderTopWidth: 1, borderTopColor: c.border },
  add: { color: c.primary, fontWeight: "700", fontSize: 13 },
  entryRow: { paddingVertical: sp.sm, borderTopWidth: 1, borderTopColor: c.border },
});
