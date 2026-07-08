import { useMemo } from "react";
import { View, Text, StyleSheet } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { useQuery } from "@tanstack/react-query";
import { Screen, BigButton } from "@/components/ui";
import { Icon } from "@/components/icons";
import { apiGet } from "@/lib/api";
import type { Session } from "@/features/training/api";
import { color, font, radius, spacing } from "@/lib/theme";

export default function WorkoutSummary() {
  const { sessionId, recommendations } = useLocalSearchParams<{ sessionId: string; recommendations: string }>();
  const { data } = useQuery({
    queryKey: ["session", sessionId],
    queryFn: () => apiGet<{ session: Session }>(`/api/sessions/${sessionId}`),
    enabled: !!sessionId,
  });
  const session = data?.session;

  const recs = useMemo(() => {
    try {
      return JSON.parse(recommendations ?? "[]") as {
        exerciseId: string;
        isNewPrWeight: boolean;
        bestWeightKg: number;
      }[];
    } catch {
      return [];
    }
  }, [recommendations]);

  const newPrs = recs.filter((r) => r.isNewPrWeight);

  return (
    <Screen scroll>
      <View style={s.center}>
        <View style={s.burst}>
          <Icon name="trophy" color={color.onAccent} size={44} />
        </View>
        <Text style={s.title}>Workout complete</Text>
        {session ? (
          <Text style={s.subtitle}>
            {Math.round((session.durationSec ?? 0) / 60)} min · {session.totalSets ?? 0} sets ·{" "}
            {Math.round(session.totalVolumeKg ?? 0)} kg moved
          </Text>
        ) : null}
      </View>

      {newPrs.length > 0 ? (
        <View style={s.prCard}>
          <Text style={s.prTitle}>New PRs 🔥</Text>
          {newPrs.map((r) => (
            <View key={r.exerciseId} style={s.prRow}>
              <Icon name="trophy" color={color.amber} size={16} />
              <Text style={s.prText}>
                {r.exerciseId.replace(/-/g, " ")} — {r.bestWeightKg}kg
              </Text>
            </View>
          ))}
        </View>
      ) : null}

      <BigButton label="Back to Train →" onPress={() => router.replace("/(tabs)/train")} />
    </Screen>
  );
}

const s = StyleSheet.create({
  center: { alignItems: "center", justifyContent: "center", paddingVertical: spacing.xxl, gap: 6 },
  burst: {
    width: 96,
    height: 96,
    borderRadius: 99,
    backgroundColor: color.accent,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 18,
    shadowColor: color.accent,
    shadowOpacity: 0.5,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 12 },
    elevation: 8,
  },
  title: { fontFamily: font.display, fontSize: 26, color: color.text },
  subtitle: { fontFamily: font.body, fontSize: 13, color: color.sub, textAlign: "center", marginTop: 4 },
  prCard: {
    backgroundColor: color.card,
    borderWidth: 1,
    borderColor: color.line,
    borderRadius: radius.md,
    padding: spacing.lg,
    marginBottom: spacing.lg,
  },
  prTitle: { fontFamily: font.bodyBold, fontSize: 15, color: color.text, marginBottom: 10 },
  prRow: { flexDirection: "row", alignItems: "center", gap: 8, paddingVertical: 6 },
  prText: { fontFamily: font.bodyMedium, fontSize: 13, color: color.sub, textTransform: "capitalize" },
});
