import { View, Text, StyleSheet, FlatList } from "react-native";
import { router } from "expo-router";
import { HeaderPage, Screen } from "@/components/ui";
import { Icon } from "@/components/icons";
import { useWorkoutHistory } from "@/features/training/api";
import { color, font, radius } from "@/lib/theme";

export default function History() {
  const { data } = useWorkoutHistory();
  const sessions = data?.sessions ?? [];

  return (
    <Screen scroll={false}>
      <HeaderPage title="History" onBack={() => router.back()} />
      <FlatList
        data={sessions}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 40 }}
        ListEmptyComponent={<Text style={{ color: color.faint, fontFamily: font.body }}>No workouts logged yet.</Text>}
        renderItem={({ item }) => (
          <View style={s.row}>
            <View style={s.icon}>
              <Icon name="check" color={color.teal} size={16} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={s.date}>{new Date(item.startedAt).toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" })}</Text>
              <Text style={s.meta}>{Math.round((item.durationSec ?? 0) / 60)} min</Text>
            </View>
            <Text style={s.volume}>{Math.round(item.totalVolumeKg ?? 0)} kg</Text>
          </View>
        )}
      />
    </Screen>
  );
}

const s = StyleSheet.create({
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
  icon: { width: 36, height: 36, borderRadius: 11, backgroundColor: "rgba(123,224,194,0.14)", alignItems: "center", justifyContent: "center" },
  date: { fontFamily: font.bodyBold, fontSize: 13.5, color: color.text },
  meta: { fontFamily: font.body, fontSize: 11.5, color: color.faint, marginTop: 1 },
  volume: { fontFamily: font.bodyBold, fontSize: 13, color: color.text },
});
