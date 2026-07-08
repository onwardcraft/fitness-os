import { View, Text, StyleSheet, ScrollView, Pressable } from "react-native";
import { router } from "expo-router";
import { Screen, Heading, Subtext, ProgressBar, Reveal } from "@/components/ui";
import { Icon } from "@/components/icons";
import { useGoals } from "@/features/goals/api";
import { color, font, radius, spacing } from "@/lib/theme";

const LINKS: { label: string; icon: any; href: string }[] = [
  { label: "Leaderboard", icon: "trophy", href: "/(tabs)/social/leaderboard" },
  { label: "Friends", icon: "users", href: "/(tabs)/social/friends" },
  { label: "Squad", icon: "flame", href: "/(tabs)/social/squad" },
  { label: "Invite", icon: "share", href: "/(tabs)/social/invite" },
];

export default function SocialHome() {
  const { data } = useGoals();
  const goals = data?.goals ?? [];

  return (
    <Screen>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 8 }}>
        <View style={s.hdr}>
          <View style={{ flex: 1 }}>
            <Heading style={{ marginBottom: 0 }}>What you're chasing</Heading>
          </View>
          <Pressable
            style={s.addBtn}
            onPress={() => router.push("/(tabs)/social/add-goal")}
            accessibilityRole="button"
            accessibilityLabel="Add goal"
            hitSlop={8}
          >
            <Icon name="plus" color={color.sub} size={16} />
          </Pressable>
        </View>
        <Subtext>Personal targets — weight, lifts, streaks.</Subtext>

        <View style={s.linkGrid}>
          {LINKS.map((l) => (
            <Pressable key={l.href} style={s.linkCard} onPress={() => router.push(l.href as any)}>
              <Icon name={l.icon} color={color.accent} size={18} />
              <Text style={s.linkLabel}>{l.label}</Text>
            </Pressable>
          ))}
        </View>

        {goals.length === 0 ? (
          <Text style={{ color: color.faint, fontFamily: font.body, marginTop: spacing.md }}>
            No goals yet — tap + to set your first target.
          </Text>
        ) : (
          goals.map((goal, i) => (
            <Reveal key={goal.id} index={i} style={s.goalCard}>
              <View style={s.goalRow}>
                <View style={s.icon}>
                  <Icon name={goal.type === "lift" ? "trophy" : goal.type === "streak" ? "flame" : "target"} color={color.accent} size={16} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={s.goalTitle}>{goal.title}</Text>
                  <Text style={s.goalMeta}>
                    {goal.currentValue != null ? `${goal.currentValue} → ${goal.targetValue}` : `Target: ${goal.targetValue}`}
                  </Text>
                </View>
                <Text style={s.goalPct}>{goal.progressPct}%</Text>
              </View>
              <ProgressBar pct={goal.progressPct} />
            </Reveal>
          ))
        )}
      </ScrollView>
    </Screen>
  );
}

const s = StyleSheet.create({
  hdr: { flexDirection: "row", alignItems: "center" },
  addBtn: { width: 34, height: 34, borderRadius: 11, borderWidth: 1, borderColor: color.line, alignItems: "center", justifyContent: "center" },
  linkGrid: { flexDirection: "row", flexWrap: "wrap", gap: 9, marginVertical: spacing.lg },
  linkCard: {
    flexBasis: "47%",
    flexGrow: 1,
    backgroundColor: color.card,
    borderWidth: 1,
    borderColor: color.line,
    borderRadius: radius.sm,
    padding: 14,
    gap: 8,
  },
  linkLabel: { fontFamily: font.bodyBold, fontSize: 13, color: color.text },
  goalCard: { backgroundColor: color.card, borderWidth: 1, borderColor: color.line, borderRadius: radius.sm, padding: 13, marginBottom: 10 },
  goalRow: { flexDirection: "row", alignItems: "center", gap: 12, marginBottom: 2 },
  icon: { width: 36, height: 36, borderRadius: 11, backgroundColor: "rgba(255,122,61,0.14)", alignItems: "center", justifyContent: "center" },
  goalTitle: { fontFamily: font.bodyBold, fontSize: 13.5, color: color.text },
  goalMeta: { fontFamily: font.body, fontSize: 11, color: color.faint, marginTop: 1 },
  goalPct: { fontFamily: font.bodyBold, fontSize: 13, color: color.accent },
});
