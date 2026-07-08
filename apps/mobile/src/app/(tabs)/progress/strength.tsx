import { View, Text, StyleSheet, FlatList } from "react-native";
import { router } from "expo-router";
import { HeaderPage, Screen } from "@/components/ui";
import { Icon } from "@/components/icons";
import { useStrength } from "@/features/progress/api";
import { color, font, radius } from "@/lib/theme";

export default function Strength() {
  const { data } = useStrength();
  const lifts = data?.lifts ?? [];
  const total = lifts.reduce((sum, l) => sum + l.est1RmKg, 0);

  return (
    <Screen scroll={false}>
      <HeaderPage title="Strength · PRs" onBack={() => router.back()} />
      <View style={s.hero}>
        <Text style={s.heroLabel}>Est. total (tracked lifts)</Text>
        <Text style={s.heroBig}>{Math.round(total)}kg</Text>
      </View>
      <FlatList
        data={lifts}
        keyExtractor={(item) => item.exerciseId}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={<Text style={{ color: color.faint, fontFamily: font.body }}>Log a few workouts to see your PRs here.</Text>}
        renderItem={({ item }) => (
          <View style={s.row}>
            <View style={s.icon}>
              <Icon name="trophy" color={color.amber} size={16} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={s.name}>{item.exerciseName}</Text>
              <Text style={s.meta}>Est. 1RM</Text>
            </View>
            <Text style={s.value}>{Math.round(item.est1RmKg)} kg</Text>
          </View>
        )}
      />
    </Screen>
  );
}

const s = StyleSheet.create({
  hero: { backgroundColor: color.card, borderWidth: 1, borderColor: color.line, borderRadius: radius.lg, padding: 20, marginBottom: 20 },
  heroLabel: { fontFamily: font.bodyMedium, fontSize: 12, color: color.faint },
  heroBig: { fontFamily: font.display, fontSize: 34, color: color.text, marginTop: 4 },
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
  icon: { width: 36, height: 36, borderRadius: 11, backgroundColor: "rgba(244,206,107,0.14)", alignItems: "center", justifyContent: "center" },
  name: { fontFamily: font.bodyBold, fontSize: 13.5, color: color.text },
  meta: { fontFamily: font.body, fontSize: 11, color: color.faint, marginTop: 1 },
  value: { fontFamily: font.bodyBold, fontSize: 13, color: color.text },
});
