import React from "react";
import { View, Text, StyleSheet, ScrollView, ActivityIndicator } from "react-native";
import { Redirect } from "expo-router";
import { useQuery } from "@tanstack/react-query";
import { api } from "../lib/api";
import { useAuth } from "../lib/auth";
import { Card, H1, H2, Muted, NavBar } from "../lib/ui";
import { c, sp, radius } from "../lib/theme";

export default function Progress() {
  const { user, loading } = useAuth();
  const weights = useQuery({ queryKey: ["weights"], queryFn: () => api("/api/weight"), enabled: !!user });

  if (loading) return <Spin />;
  if (!user) return <Redirect href="/login" />;

  const rows: any[] = (weights.data ?? []).slice().reverse(); // oldest → newest
  const vals = rows.map((r) => r.weightKg);
  const min = Math.min(...vals, Infinity);
  const max = Math.max(...vals, -Infinity);

  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <NavBar />
      <ScrollView contentContainerStyle={styles.wrap}>
        <View style={styles.inner}>
          <H1>Progress</H1>
          <Card style={{ marginTop: sp.md }}>
            <H2>Weight trend</H2>
            {rows.length === 0 ? (
              <Muted>No weigh-ins yet. Log your weight on the Today tab.</Muted>
            ) : (
              <>
                <View style={styles.chart}>
                  {rows.map((r, i) => {
                    const range = max - min || 1;
                    const h = 20 + ((r.weightKg - min) / range) * 120;
                    return (
                      <View key={i} style={styles.barWrap}>
                        <View style={[styles.bar, { height: h }]} />
                      </View>
                    );
                  })}
                </View>
                <View style={{ flexDirection: "row", justifyContent: "space-between", marginTop: sp.sm }}>
                  <Muted>{rows[0].logDate}</Muted>
                  <Muted>{rows[rows.length - 1].logDate}</Muted>
                </View>
                <Text style={styles.now}>
                  {rows[rows.length - 1].weightKg} kg
                  {rows.length > 1 && (
                    <Text style={{ color: rows[rows.length - 1].weightKg <= rows[0].weightKg ? c.green : c.amber }}>
                      {"  "}
                      {(rows[rows.length - 1].weightKg - rows[0].weightKg).toFixed(1)} kg overall
                    </Text>
                  )}
                </Text>
              </>
            )}
          </Card>

          <Card>
            <H2>History</H2>
            {rows.slice().reverse().map((r, i) => (
              <View key={i} style={styles.row}>
                <Text style={{ color: c.text }}>{r.logDate}</Text>
                <Text style={{ color: c.muted }}>{r.weightKg} kg{r.bodyFatPct ? ` · ${r.bodyFatPct}%` : ""}</Text>
              </View>
            ))}
            {rows.length === 0 && <Muted>—</Muted>}
          </Card>
        </View>
      </ScrollView>
    </View>
  );
}

function Spin() {
  return <View style={{ padding: sp.xxl, alignItems: "center" }}><ActivityIndicator color={c.primary} /></View>;
}

const styles = StyleSheet.create({
  wrap: { padding: sp.lg, alignItems: "center" },
  inner: { width: "100%", maxWidth: 640 },
  chart: { flexDirection: "row", alignItems: "flex-end", gap: 4, height: 150, marginTop: sp.sm },
  barWrap: { flex: 1, alignItems: "center", justifyContent: "flex-end" },
  bar: { width: "70%", maxWidth: 24, backgroundColor: c.primary, borderRadius: radius.sm },
  now: { color: c.text, fontWeight: "800", fontSize: 20, marginTop: sp.md },
  row: { flexDirection: "row", justifyContent: "space-between", paddingVertical: sp.sm, borderTopWidth: 1, borderTopColor: c.border },
});
