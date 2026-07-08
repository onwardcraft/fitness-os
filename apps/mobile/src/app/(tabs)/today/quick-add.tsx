import { View, Text, StyleSheet, Pressable } from "react-native";
import { router } from "expo-router";
import { Icon } from "@/components/icons";
import { color, font, radius, spacing } from "@/lib/theme";

const ACTIONS: { icon: any; title: string; subtitle: string; onPress: () => void }[] = [
  { icon: "fork", title: "Log a meal", subtitle: "Search or scan", onPress: () => router.replace("/(tabs)/nutrition/search") },
  { icon: "drop", title: "Add water", subtitle: "+250ml", onPress: () => router.back() },
  { icon: "scale", title: "Log weight", subtitle: "Today", onPress: () => router.replace("/(tabs)/progress/weight") },
  { icon: "dumbbell", title: "Start workout", subtitle: "Today's plan", onPress: () => router.replace("/(tabs)/train") },
];

export default function QuickAdd() {
  return (
    <View style={s.sheet}>
      <View style={s.handle} />
      <Text style={s.title}>Quick add</Text>
      {ACTIONS.map((a) => (
        <Pressable key={a.title} style={s.row} onPress={a.onPress}>
          <View style={s.icon}>
            <Icon name={a.icon} color={color.accent} size={17} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={s.rowTitle}>{a.title}</Text>
            <Text style={s.rowSubtitle}>{a.subtitle}</Text>
          </View>
          <Icon name="chevron" color={color.faint} size={16} />
        </Pressable>
      ))}
    </View>
  );
}

const s = StyleSheet.create({
  sheet: { flex: 1, backgroundColor: color.bg, padding: spacing.lg, paddingTop: spacing.md },
  handle: { width: 38, height: 4, borderRadius: 9, backgroundColor: color.line, alignSelf: "center", marginBottom: spacing.lg },
  title: { fontFamily: font.display, fontSize: 19, color: color.text, marginBottom: spacing.md },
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
  rowTitle: { fontFamily: font.bodyBold, fontSize: 13.5, color: color.text },
  rowSubtitle: { fontFamily: font.body, fontSize: 11, color: color.faint, marginTop: 1 },
});
