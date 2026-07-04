import { View, Text, StyleSheet, ScrollView, Pressable } from "react-native";
import { router } from "expo-router";
import { useSession } from "@/lib/auth-client";
import { Screen, RingProgress } from "@/components/ui";
import { Icon } from "@/components/icons";
import { useRoutine, useCheckRoutineItem } from "@/features/lifestyle/api";
import { useAddWater } from "@/features/nutrition/api";
import { color, font, radius, spacing } from "@/lib/theme";

const today = new Date().toISOString().slice(0, 10);

export default function Today() {
  const { data: session } = useSession();
  const { data } = useRoutine(today);
  const check = useCheckRoutineItem();
  const addWater = useAddWater();

  const items = data?.items ?? [];
  const score = data?.score;

  const onToggle = async (itemId: string, current: boolean) => {
    const wasPeak = score?.isPeakDay ?? false;
    const result = await check.mutateAsync({ itemId, logDate: today, completed: !current });
    if (result.score.isPeakDay && !wasPeak) {
      router.push("/(tabs)/today/peak-day");
    }
  };

  const dayLabel = new Date().toLocaleDateString(undefined, { weekday: "long", month: "short", day: "numeric" });

  const quickActions: { icon: any; label: string; onPress: () => void }[] = [
    { icon: "dumbbell", label: "Train", onPress: () => router.push("/(tabs)/train") },
    { icon: "drop", label: "Water", onPress: () => addWater.mutate(250) },
    { icon: "fork", label: "Meal", onPress: () => router.push("/(tabs)/nutrition/search") },
    { icon: "scale", label: "Weigh", onPress: () => router.push("/(tabs)/progress/weight") },
  ];

  return (
    <Screen>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 100 }}>
        <View style={s.hdr}>
          <View>
            <Text style={s.hdrSub}>{dayLabel}</Text>
            <Text style={s.hdrName}>Morning, {session?.user.name ?? "there"}</Text>
          </View>
          <View style={{ flexDirection: "row", gap: 8 }}>
            <Pressable style={s.iconBtn} onPress={() => router.push("/(tabs)/today/quick-add")}>
              <Icon name="plus" color={color.sub} size={16} />
            </Pressable>
            <Pressable style={s.iconBtn} onPress={() => router.push("/settings")}>
              <Icon name="gear" color={color.sub} size={16} />
            </Pressable>
          </View>
        </View>

        <View style={s.hero}>
          <View style={s.heroContent}>
            <Text style={s.heroLabel}>Today's Score</Text>
            <Text style={s.heroSub}>
              {score ? `${score.done} of ${score.total} rituals` : "Set up your playbook"}
              {score?.isPeakDay ? " — peak day 🔥" : ""}
            </Text>
          </View>
          <RingProgress pct={score?.pct ?? 0} size={64} color={color.onAccent} trackColor="rgba(28,10,2,0.18)">
            <Text style={s.ringPct}>{score?.pct ?? 0}</Text>
          </RingProgress>
        </View>

        <View style={s.quickRow}>
          {quickActions.map((qa) => (
            <Pressable key={qa.label} style={s.quickItem} onPress={qa.onPress}>
              <View style={s.quickIcon}>
                <Icon name={qa.icon} color={color.sub} size={18} />
              </View>
              <Text style={s.quickLabel}>{qa.label}</Text>
            </Pressable>
          ))}
        </View>

        <View style={s.sectionHead}>
          <Text style={s.sectionTitleText}>Today's playbook</Text>
          <Pressable onPress={() => router.push("/(tabs)/today/routine-editor")}>
            <Text style={s.editLink}>Edit</Text>
          </Pressable>
        </View>

        {items.map((item) => (
          <Pressable key={item.id} style={[s.row, item.completed && s.rowDone]} onPress={() => onToggle(item.id, item.completed)}>
            <View style={s.rowIcon}>
              <Icon
                name={item.type === "workout" ? "dumbbell" : item.type === "water" ? "drop" : "clock"}
                color={item.completed ? color.teal : color.sub}
                size={16}
              />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[s.rowTitle, item.completed && s.rowTitleDone]}>{item.title}</Text>
              <Text style={s.rowTime}>{item.time}</Text>
            </View>
            <View style={[s.check, item.completed && s.checkDone]}>
              {item.completed ? <Icon name="check" color={color.onAccent} size={12} /> : null}
            </View>
          </Pressable>
        ))}

        <View style={s.linksRow}>
          <Pressable style={s.linkChip} onPress={() => router.push("/(tabs)/today/supplements")}>
            <Text style={s.linkChipText}>Supplements</Text>
          </Pressable>
          <Pressable style={s.linkChip} onPress={() => router.push("/(tabs)/today/habits")}>
            <Text style={s.linkChipText}>Habits</Text>
          </Pressable>
          <Pressable style={s.linkChip} onPress={() => router.push("/(tabs)/today/steps")}>
            <Text style={s.linkChipText}>Steps</Text>
          </Pressable>
        </View>
      </ScrollView>
    </Screen>
  );
}

const s = StyleSheet.create({
  hdr: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", marginBottom: spacing.lg },
  hdrSub: { fontFamily: font.body, fontSize: 12, color: color.sub },
  hdrName: { fontFamily: font.display, fontSize: 20, color: color.text, marginTop: 2 },
  iconBtn: { width: 34, height: 34, borderRadius: 11, borderWidth: 1, borderColor: color.line, alignItems: "center", justifyContent: "center" },
  hero: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderRadius: radius.lg,
    padding: spacing.xl,
    backgroundColor: color.accent,
    marginBottom: spacing.lg,
  },
  heroContent: { flex: 1, paddingRight: 12 },
  heroLabel: { fontFamily: font.bodyMedium, fontSize: 12, color: color.onAccent, opacity: 0.75 },
  heroSub: { fontFamily: font.bodySemibold, fontSize: 12.5, color: color.onAccent, opacity: 0.9, marginTop: 6 },
  ringPct: { fontFamily: font.display, fontSize: 15, color: color.onAccent },
  quickRow: { flexDirection: "row", justifyContent: "space-between", marginBottom: spacing.lg },
  quickItem: { alignItems: "center", gap: 7, flex: 1 },
  quickIcon: { width: 50, height: 50, borderRadius: 16, backgroundColor: color.card, borderWidth: 1, borderColor: color.line, alignItems: "center", justifyContent: "center" },
  quickLabel: { fontFamily: font.bodyMedium, fontSize: 10.5, color: color.sub },
  sectionHead: { flexDirection: "row", justifyContent: "space-between", alignItems: "baseline", marginBottom: spacing.md },
  sectionTitleText: { fontFamily: font.bodyBold, fontSize: 15, color: color.text },
  editLink: { fontFamily: font.bodySemibold, fontSize: 12, color: color.faint },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 13,
    borderRadius: radius.sm,
    backgroundColor: color.card,
    borderWidth: 1,
    borderColor: color.line,
    marginBottom: 8,
  },
  rowDone: { opacity: 0.55 },
  rowIcon: { width: 36, height: 36, borderRadius: 11, backgroundColor: color.card2, alignItems: "center", justifyContent: "center" },
  rowTitle: { fontFamily: font.bodySemibold, fontSize: 13.5, color: color.text },
  rowTitleDone: { textDecorationLine: "line-through", color: color.faint },
  rowTime: { fontFamily: font.body, fontSize: 11.5, color: color.faint, marginTop: 1 },
  check: { width: 25, height: 25, borderRadius: 8, borderWidth: 2, borderColor: color.line, alignItems: "center", justifyContent: "center" },
  checkDone: { backgroundColor: color.accent, borderColor: color.accent },
  linksRow: { flexDirection: "row", gap: 8, marginTop: spacing.md },
  linkChip: { flex: 1, backgroundColor: color.card, borderWidth: 1, borderColor: color.line, borderRadius: 99, paddingVertical: 10, alignItems: "center" },
  linkChipText: { fontFamily: font.bodySemibold, fontSize: 11.5, color: color.sub },
});
