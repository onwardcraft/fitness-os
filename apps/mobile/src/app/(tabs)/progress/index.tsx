import { View, Text, StyleSheet, ScrollView, Pressable } from "react-native";
import { router } from "expo-router";
import { Screen, Heading, Subtext } from "@/components/ui";
import { Icon } from "@/components/icons";
import { useWeightLogs, useStrength } from "@/features/progress/api";
import { color, font, radius, spacing } from "@/lib/theme";

const LINKS: { label: string; icon: any; href: string }[] = [
  { label: "Body weight", icon: "scale", href: "/(tabs)/progress/weight" },
  { label: "Measurements", icon: "ruler", href: "/(tabs)/progress/measurements" },
  { label: "Progress photos", icon: "camera", href: "/(tabs)/progress/photos" },
  { label: "Before / After", icon: "swap", href: "/(tabs)/progress/before-after" },
  { label: "Strength & PRs", icon: "trophy", href: "/(tabs)/progress/strength" },
  { label: "Achievements", icon: "trophy", href: "/(tabs)/progress/achievements" },
  { label: "Sleep", icon: "bed", href: "/(tabs)/progress/sleep" },
];

export default function ProgressOverview() {
  const { data: weightData } = useWeightLogs();
  const { data: strengthData } = useStrength();
  const logs = weightData?.weightLogs ?? [];
  const latest = logs[0];
  const oldest30d = logs[Math.min(logs.length - 1, 29)];
  const delta = latest && oldest30d ? latest.weightKg - oldest30d.weightKg : null;
  const totalEst1Rm = (strengthData?.lifts ?? []).reduce((sum, l) => sum + l.est1RmKg, 0);

  return (
    <Screen>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 100 }}>
        <Heading>Your progress</Heading>
        <Subtext>Everything you've tracked, in one place.</Subtext>

        <View style={s.statRow}>
          <View style={s.statCard}>
            <Text style={s.statLabel}>Weight</Text>
            <Text style={s.statValue}>{latest ? `${latest.weightKg}kg` : "—"}</Text>
            {delta != null ? (
              <Text style={[s.statDelta, { color: delta <= 0 ? color.teal : color.rose }]}>
                {delta <= 0 ? "▼" : "▲"} {Math.abs(delta).toFixed(1)}kg
              </Text>
            ) : null}
          </View>
          <View style={s.statCard}>
            <Text style={s.statLabel}>Est. total (tracked lifts)</Text>
            <Text style={s.statValue}>{totalEst1Rm ? `${Math.round(totalEst1Rm)}kg` : "—"}</Text>
          </View>
        </View>

        {LINKS.map((link) => (
          <Pressable key={link.href} style={s.row} onPress={() => router.push(link.href as any)}>
            <View style={s.icon}>
              <Icon name={link.icon} color={color.accent} size={16} />
            </View>
            <Text style={s.rowText}>{link.label}</Text>
            <Icon name="chevron" color={color.faint} size={16} />
          </Pressable>
        ))}
      </ScrollView>
    </Screen>
  );
}

const s = StyleSheet.create({
  statRow: { flexDirection: "row", gap: 9, marginVertical: spacing.lg },
  statCard: { flex: 1, backgroundColor: color.card, borderWidth: 1, borderColor: color.line, borderRadius: radius.sm, padding: 13 },
  statLabel: { fontFamily: font.bodyMedium, fontSize: 11, color: color.faint },
  statValue: { fontFamily: font.display, fontSize: 20, color: color.text, marginTop: 4 },
  statDelta: { fontFamily: font.bodySemibold, fontSize: 11, marginTop: 3 },
  row: {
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
  icon: { width: 36, height: 36, borderRadius: 11, backgroundColor: "rgba(255,122,61,0.14)", alignItems: "center", justifyContent: "center" },
  rowText: { flex: 1, fontFamily: font.bodyBold, fontSize: 13.5, color: color.text },
});
