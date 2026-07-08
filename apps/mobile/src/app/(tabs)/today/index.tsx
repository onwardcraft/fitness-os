import { View, Text, StyleSheet, ScrollView, Pressable } from "react-native";
import { router } from "expo-router";
import { useSession } from "@/lib/auth-client";
import { Screen, RingProgress, CountUpNumber, Reveal } from "@/components/ui";
import { Icon } from "@/components/icons";
import { useRoutine, useCheckRoutineItem } from "@/features/lifestyle/api";
import { useAddWater } from "@/features/nutrition/api";
import { localDateString } from "@/lib/dates";
import { color, font, glow, radius, spacing } from "@/lib/theme";

export default function Today() {
  const { data: session } = useSession();
  // Computed per-mount, not a module-level constant — a constant frozen at
  // bundle-load time would never advance to the next day for a session left
  // open overnight.
  const today = localDateString();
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
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 8 }}>
        <View style={s.hdr}>
          <View>
            <Text style={s.hdrSub}>{dayLabel}</Text>
            <Text style={s.hdrName}>Morning, {session?.user.name ?? "there"}</Text>
          </View>
          <View style={{ flexDirection: "row", gap: 8 }}>
            <Pressable
              style={s.iconBtn}
              onPress={() => router.push("/(tabs)/today/quick-add")}
              accessibilityRole="button"
              accessibilityLabel="Quick add"
            >
              <Icon name="plus" color={color.sub} size={16} />
            </Pressable>
            <Pressable
              style={s.iconBtn}
              onPress={() => router.push("/settings")}
              accessibilityRole="button"
              accessibilityLabel="Settings"
            >
              <Icon name="gear" color={color.sub} size={16} />
            </Pressable>
          </View>
        </View>

        <View style={s.hero}>
          <Text style={s.heroLabel}>TODAY'S SCORE</Text>
          <View style={s.heroBody}>
            <RingProgress pct={score?.pct ?? 0} size={128} strokeWidth={9} color={color.accent} trackColor={color.card2}>
              <CountUpNumber value={score?.pct ?? 0} suffix="%" style={s.heroNumber} />
            </RingProgress>
            <View style={s.heroSideText}>
              <Text style={s.heroSub}>
                {score ? `${score.done} of ${score.total} rituals` : "Set up your playbook"}
              </Text>
              {score?.isPeakDay ? (
                <View style={s.peakBadge}>
                  <Icon name="flame" color={color.accent} size={12} />
                  <Text style={s.peakBadgeText}>Peak day</Text>
                </View>
              ) : null}
            </View>
          </View>
        </View>

        <View style={s.quickRow}>
          {quickActions.map((qa, i) => (
            <Reveal key={qa.label} index={i} style={{ flex: 1 }}>
              <Pressable style={s.quickItem} onPress={qa.onPress}>
                <View style={s.quickIcon}>
                  <Icon name={qa.icon} color={color.sub} size={18} />
                </View>
                <Text style={s.quickLabel}>{qa.label}</Text>
              </Pressable>
            </Reveal>
          ))}
        </View>

        <View style={s.sectionHead}>
          <Text style={s.sectionTitleText}>Today's playbook</Text>
          <Pressable onPress={() => router.push("/(tabs)/today/routine-editor")}>
            <Text style={s.editLink}>Edit</Text>
          </Pressable>
        </View>

        {items.map((item, i) => (
          <Reveal key={item.id} index={i}>
            <Pressable style={[s.row, item.completed && s.rowDone]} onPress={() => onToggle(item.id, item.completed)}>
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
          </Reveal>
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
    borderRadius: radius.lg,
    padding: spacing.xl,
    backgroundColor: color.card3,
    borderWidth: 1,
    borderColor: color.lineLite,
    marginBottom: spacing.lg,
    ...glow(color.accent, { opacity: 0.16, radius: 32, y: 14 }),
  },
  heroLabel: { fontFamily: font.bodyBold, fontSize: 11, color: color.faint, letterSpacing: 1.2, marginBottom: spacing.lg },
  heroBody: { flexDirection: "row", alignItems: "center", gap: spacing.xl },
  heroSideText: { flex: 1, gap: 8 },
  heroSub: { fontFamily: font.bodySemibold, fontSize: 13.5, color: color.sub, lineHeight: 19 },
  heroNumber: { fontFamily: font.display, fontSize: 26, color: color.text, letterSpacing: -0.5, width: 86 },
  peakBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    alignSelf: "flex-start",
    backgroundColor: "rgba(255,122,61,0.14)",
    borderRadius: 99,
    paddingVertical: 5,
    paddingHorizontal: 10,
  },
  peakBadgeText: { fontFamily: font.bodyBold, fontSize: 11, color: color.accent },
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
