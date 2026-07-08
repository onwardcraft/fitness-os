import { View, Text, StyleSheet, Pressable } from "react-native";
import { router } from "expo-router";
import { HeaderPage, Screen } from "@/components/ui";
import { Icon } from "@/components/icons";
import { useWaterDay, useAddWater } from "@/features/nutrition/api";
import { color, font, radius, spacing } from "@/lib/theme";

const QUICK_ADD = [250, 500, 750];

export default function Water() {
  const { data } = useWaterDay();
  const addWater = useAddWater();
  const totalMl = data?.totalMl ?? 0;
  const goalMl = 2750; // TODO: read from profile.waterGoalMl once Settings exposes it

  return (
    <Screen scroll>
      <HeaderPage title="Hydration" onBack={() => router.back()} />
      <View style={s.hero}>
        <Text style={s.heroLabel}>Today</Text>
        <Text style={s.heroBig}>{(totalMl / 1000).toFixed(2)}L</Text>
        <Text style={s.heroSub}>of {(goalMl / 1000).toFixed(1)}L · {Math.round((totalMl / goalMl) * 100)}%</Text>
      </View>

      <View style={{ flexDirection: "row", gap: 8, marginBottom: spacing.lg }}>
        {QUICK_ADD.map((amt) => (
          <Pressable key={amt} style={s.quickBtn} onPress={() => addWater.mutate(amt)} disabled={addWater.isPending}>
            <Icon name="drop" color={color.blue} size={18} />
            <Text style={s.quickLabel}>+{amt}ml</Text>
          </Pressable>
        ))}
      </View>

      <Text style={s.sectionTitle}>Today</Text>
      {(data?.logs ?? []).map((log) => (
        <View key={log.id} style={s.row}>
          <View style={s.icon}>
            <Icon name="drop" color={color.blue} size={16} />
          </View>
          <Text style={s.rowText}>{log.amountMl}ml</Text>
          <Text style={s.rowTime}>{new Date(log.loggedAt).toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" })}</Text>
        </View>
      ))}
    </Screen>
  );
}

const s = StyleSheet.create({
  hero: { backgroundColor: color.card, borderWidth: 1, borderColor: color.line, borderRadius: radius.lg, padding: spacing.xl, marginBottom: spacing.lg },
  heroLabel: { fontFamily: font.bodyMedium, fontSize: 12, color: color.faint },
  heroBig: { fontFamily: font.display, fontSize: 34, color: color.blue, marginVertical: 4 },
  heroSub: { fontFamily: font.bodyMedium, fontSize: 12, color: color.sub },
  quickBtn: { flex: 1, backgroundColor: color.card, borderWidth: 1, borderColor: color.line, borderRadius: radius.sm, padding: 14, alignItems: "center", gap: 6 },
  quickLabel: { fontFamily: font.bodySemibold, fontSize: 12, color: color.text },
  sectionTitle: { fontFamily: font.bodyBold, fontSize: 15, color: color.text, marginBottom: 10 },
  row: { flexDirection: "row", alignItems: "center", gap: 10, backgroundColor: color.card, borderWidth: 1, borderColor: color.line, borderRadius: radius.sm, padding: 12, marginBottom: 8 },
  icon: { width: 32, height: 32, borderRadius: 10, backgroundColor: "rgba(143,183,255,0.14)", alignItems: "center", justifyContent: "center" },
  rowText: { flex: 1, fontFamily: font.bodySemibold, fontSize: 13, color: color.text },
  rowTime: { fontFamily: font.body, fontSize: 11.5, color: color.faint },
});
