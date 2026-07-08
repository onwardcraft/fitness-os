import { View, Text, StyleSheet, ScrollView, Pressable } from "react-native";
import { router } from "expo-router";
import { Screen, Heading, Subtext, TrendChart, StreakBars, Reveal } from "@/components/ui";
import { Icon } from "@/components/icons";
import { useWeightLogs, useStrength } from "@/features/progress/api";
import { useDailyScoreHistory } from "@/features/lifestyle/api";
import { localDateString } from "@/lib/dates";
import { color, font, glow, radius, spacing } from "@/lib/theme";

function last7DayLabels(): string[] {
  return Array.from({ length: 7 }).map((_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    return d.toLocaleDateString(undefined, { weekday: "narrow" });
  });
}

/** Maps sparse daily-score rows onto a dense last-7-days array (0 for days with no data yet). */
function last7DayPcts(rows: { logDate: string; pct: number }[]): number[] {
  const byDate = new Map(rows.map((r) => [r.logDate, r.pct]));
  return Array.from({ length: 7 }).map((_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    const key = localDateString(d);
    return (byDate.get(key) ?? 0) / 100;
  });
}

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
  const { data: scoreHistory } = useDailyScoreHistory(7);
  const logs = weightData?.weightLogs ?? [];
  const latest = logs[0];
  const oldest30d = logs[Math.min(logs.length - 1, 29)];
  const delta = latest && oldest30d ? latest.weightKg - oldest30d.weightKg : null;
  const totalEst1Rm = (strengthData?.lifts ?? []).reduce((sum, l) => sum + l.est1RmKg, 0);
  // Server returns oldest-first already; chart wants the same left-to-right chronology.
  const weightTrend = [...logs].reverse().slice(-30).map((l) => l.weightKg);
  const weekPcts = last7DayPcts(scoreHistory?.dailyScores ?? []);

  return (
    <Screen>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 8 }}>
        <Heading>Your progress</Heading>
        <Subtext>Everything you've tracked, in one place.</Subtext>

        <Pressable style={s.hero} onPress={() => router.push("/(tabs)/progress/weight")}>
          <View style={s.heroHead}>
            <View>
              <Text style={s.heroLabel}>BODY WEIGHT</Text>
              <Text style={s.heroValue}>{latest ? `${latest.weightKg}` : "—"}<Text style={s.heroUnit}> kg</Text></Text>
            </View>
            {delta != null ? (
              <View style={[s.deltaPill, { backgroundColor: delta <= 0 ? "rgba(123,224,194,0.14)" : "rgba(255,157,166,0.14)" }]}>
                <Text style={[s.deltaText, { color: delta <= 0 ? color.teal : color.rose }]}>
                  {delta <= 0 ? "▼" : "▲"} {Math.abs(delta).toFixed(1)}kg · 30d
                </Text>
              </View>
            ) : null}
          </View>
          {weightTrend.length >= 2 ? (
            <TrendChart values={weightTrend} height={72} strokeColor={color.accent} fillId="weightFill" />
          ) : (
            <Text style={s.heroEmpty}>Log a few weigh-ins to see your trend here.</Text>
          )}
        </Pressable>

        <View style={s.weekCard}>
          <View style={s.weekHead}>
            <Text style={s.weekTitle}>This week</Text>
            <Text style={s.weekSub}>{Math.round(weekPcts.reduce((a, b) => a + b, 0) / weekPcts.length * 100)}% avg</Text>
          </View>
          <StreakBars values={weekPcts} labels={last7DayLabels()} barColor={color.accent} height={54} />
        </View>

        <View style={s.statRow}>
          <View style={s.statCard}>
            <Text style={s.statLabel}>Est. total (tracked lifts)</Text>
            <Text style={s.statValue}>{totalEst1Rm ? `${Math.round(totalEst1Rm)}kg` : "—"}</Text>
          </View>
        </View>

        {LINKS.map((link, i) => (
          <Reveal key={link.href} index={i}>
            <Pressable style={s.row} onPress={() => router.push(link.href as any)}>
              <View style={s.icon}>
                <Icon name={link.icon} color={color.accent} size={16} />
              </View>
              <Text style={s.rowText}>{link.label}</Text>
              <Icon name="chevron" color={color.faint} size={16} />
            </Pressable>
          </Reveal>
        ))}
      </ScrollView>
    </Screen>
  );
}

const s = StyleSheet.create({
  hero: {
    backgroundColor: color.card3,
    borderWidth: 1,
    borderColor: color.lineLite,
    borderRadius: radius.lg,
    padding: spacing.lg,
    marginTop: spacing.lg,
    marginBottom: spacing.md,
    ...glow(color.accent, { opacity: 0.14, radius: 28, y: 12 }),
  },
  heroHead: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", marginBottom: spacing.sm },
  heroLabel: { fontFamily: font.bodyBold, fontSize: 10.5, color: color.faint, letterSpacing: 1.1 },
  heroValue: { fontFamily: font.display, fontSize: 34, color: color.text, letterSpacing: -1, marginTop: 4 },
  heroUnit: { fontFamily: font.bodyBold, fontSize: 14, color: color.sub },
  heroEmpty: { fontFamily: font.body, fontSize: 12, color: color.faint, paddingVertical: spacing.lg },
  deltaPill: { borderRadius: 99, paddingVertical: 6, paddingHorizontal: 10, marginTop: 2 },
  deltaText: { fontFamily: font.bodyBold, fontSize: 11.5 },
  weekCard: {
    backgroundColor: color.card,
    borderWidth: 1,
    borderColor: color.line,
    borderRadius: radius.md,
    padding: spacing.lg,
    marginBottom: spacing.lg,
  },
  weekHead: { flexDirection: "row", justifyContent: "space-between", alignItems: "baseline", marginBottom: spacing.md },
  weekTitle: { fontFamily: font.bodyBold, fontSize: 13.5, color: color.text },
  weekSub: { fontFamily: font.bodySemibold, fontSize: 12, color: color.faint },
  statRow: { flexDirection: "row", gap: 9, marginBottom: spacing.lg },
  statCard: { flex: 1, backgroundColor: color.card, borderWidth: 1, borderColor: color.line, borderRadius: radius.sm, padding: 13 },
  statLabel: { fontFamily: font.bodyMedium, fontSize: 11, color: color.faint },
  statValue: { fontFamily: font.display, fontSize: 20, color: color.text, marginTop: 4 },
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
