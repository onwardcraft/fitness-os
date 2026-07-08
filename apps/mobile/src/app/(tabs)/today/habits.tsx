import { View, Text, StyleSheet } from "react-native";
import { router } from "expo-router";
import { HeaderPage, Screen } from "@/components/ui";
import { Icon } from "@/components/icons";
import { useStreaks, useRoutine } from "@/features/lifestyle/api";
import { color, font, radius, spacing } from "@/lib/theme";

export default function Habits() {
  const { data: streaksData } = useStreaks();
  const { data: routineData } = useRoutine();
  const peakStreak = streaksData?.streaks.find((s) => s.streakType === "peak_day");
  const items = routineData?.items ?? [];

  return (
    <Screen scroll>
      <HeaderPage title="Habits · streaks" onBack={() => router.back()} />
      <View style={s.hero}>
        <Text style={s.heroLabel}>Current streak</Text>
        <Text style={s.heroBig}>
          {peakStreak?.currentCount ?? 0}
          <Text style={s.heroUnit}> days</Text>
        </Text>
        <Text style={s.heroSub}>Best: {peakStreak?.bestCount ?? 0} · keep it alive 🔥</Text>
      </View>

      <Text style={s.sectionTitle}>Today's rituals</Text>
      {items.map((item) => (
        <View key={item.id} style={s.row}>
          <View style={s.icon}>
            <Icon name={item.completed ? "check" : "clock"} color={item.completed ? color.teal : color.faint} size={16} />
          </View>
          <Text style={s.rowText}>{item.title}</Text>
          <Text style={[s.rowStatus, { color: item.completed ? color.teal : color.faint }]}>
            {item.completed ? "Done" : "Pending"}
          </Text>
        </View>
      ))}
    </Screen>
  );
}

const s = StyleSheet.create({
  hero: { backgroundColor: color.card, borderWidth: 1, borderColor: color.line, borderRadius: radius.lg, padding: spacing.xl, marginBottom: spacing.lg },
  heroLabel: { fontFamily: font.bodyMedium, fontSize: 12, color: color.faint },
  heroBig: { fontFamily: font.display, fontSize: 40, color: color.accent, marginVertical: 4 },
  heroUnit: { fontSize: 18, color: color.sub },
  heroSub: { fontFamily: font.bodyMedium, fontSize: 12, color: color.sub },
  sectionTitle: { fontFamily: font.bodyBold, fontSize: 15, color: color.text, marginBottom: spacing.md },
  row: { flexDirection: "row", alignItems: "center", gap: 10, backgroundColor: color.card, borderWidth: 1, borderColor: color.line, borderRadius: radius.sm, padding: 12, marginBottom: 8 },
  icon: { width: 32, height: 32, borderRadius: 10, backgroundColor: color.card2, alignItems: "center", justifyContent: "center" },
  rowText: { flex: 1, fontFamily: font.bodySemibold, fontSize: 13, color: color.text },
  rowStatus: { fontFamily: font.bodySemibold, fontSize: 12 },
});
