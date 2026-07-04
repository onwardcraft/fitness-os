import { View, Text, StyleSheet } from "react-native";
import { router } from "expo-router";
import { HeaderPage, Screen, ProgressBar } from "@/components/ui";
import { Icon } from "@/components/icons";
import { useMyStats, type MeStats } from "@/features/me/api";
import { color, font, radius, spacing } from "@/lib/theme";

type IconName = React.ComponentProps<typeof Icon>["name"];

interface BadgeDef {
  icon: IconName;
  title: string;
  desc: string;
  value: (s: MeStats) => number;
  target: number;
}

const BADGES: BadgeDef[] = [
  { icon: "check", title: "First rep", desc: "Complete 1 workout", value: (s) => s.workoutsCompleted, target: 1 },
  { icon: "dumbbell", title: "Consistent", desc: "10 workouts logged", value: (s) => s.workoutsCompleted, target: 10 },
  { icon: "dumbbell", title: "Committed", desc: "25 workouts logged", value: (s) => s.workoutsCompleted, target: 25 },
  { icon: "scale", title: "Ton club", desc: "10,000 kg lifted", value: (s) => s.totalVolumeKg, target: 10000 },
  { icon: "trophy", title: "Iron hauler", desc: "100,000 kg lifted", value: (s) => s.totalVolumeKg, target: 100000 },
  { icon: "flame", title: "On a roll", desc: "7-day peak streak", value: (s) => s.bestStreak, target: 7 },
  { icon: "flame", title: "Unstoppable", desc: "30-day peak streak", value: (s) => s.bestStreak, target: 30 },
  { icon: "target", title: "Peak performer", desc: "10 peak days", value: (s) => s.peakDays, target: 10 },
  { icon: "clock", title: "Showing up", desc: "30 days tracked", value: (s) => s.daysLogged, target: 30 },
];

function Badge({ def, stats }: { def: BadgeDef; stats: MeStats }) {
  const current = def.value(stats);
  const unlocked = current >= def.target;
  const pct = Math.min(100, (current / def.target) * 100);
  return (
    <View style={[s.badge, unlocked && s.badgeOn]}>
      <View style={[s.badgeIcon, unlocked && s.badgeIconOn]}>
        <Icon name={def.icon} color={unlocked ? color.onAccent : color.faint} size={18} />
      </View>
      <Text style={[s.badgeTitle, !unlocked && s.locked]}>{def.title}</Text>
      <Text style={s.badgeDesc}>{def.desc}</Text>
      {!unlocked ? (
        <View style={{ marginTop: 8 }}>
          <ProgressBar pct={pct} />
          <Text style={s.progressText}>
            {current.toLocaleString()} / {def.target.toLocaleString()}
          </Text>
        </View>
      ) : (
        <Text style={s.unlockedTag}>Unlocked</Text>
      )}
    </View>
  );
}

export default function Achievements() {
  const { data } = useMyStats();
  const stats = data ?? { workoutsCompleted: 0, totalVolumeKg: 0, daysLogged: 0, peakDays: 0, currentStreak: 0, bestStreak: 0 };
  const unlocked = BADGES.filter((b) => b.value(stats) >= b.target).length;

  return (
    <Screen scroll>
      <HeaderPage title="Achievements" onBack={() => router.back()} />
      <View style={s.hero}>
        <Text style={s.heroCount}>
          {unlocked}
          <Text style={s.heroTotal}> / {BADGES.length}</Text>
        </Text>
        <Text style={s.heroLabel}>badges unlocked</Text>
      </View>
      <View style={s.grid}>
        {BADGES.map((b) => (
          <Badge key={b.title} def={b} stats={stats} />
        ))}
      </View>
    </Screen>
  );
}

const s = StyleSheet.create({
  hero: {
    backgroundColor: color.card,
    borderWidth: 1,
    borderColor: color.line,
    borderRadius: radius.lg,
    padding: spacing.xl,
    marginBottom: spacing.lg,
    alignItems: "center",
  },
  heroCount: { fontFamily: font.display, fontSize: 36, color: color.accent },
  heroTotal: { fontFamily: font.display, fontSize: 22, color: color.faint },
  heroLabel: { fontFamily: font.bodyMedium, fontSize: 12.5, color: color.sub, marginTop: 2 },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  badge: {
    flexGrow: 1,
    flexBasis: "45%",
    minWidth: 150,
    backgroundColor: color.card,
    borderWidth: 1.5,
    borderColor: color.line,
    borderRadius: radius.md,
    padding: spacing.lg,
  },
  badgeOn: { borderColor: color.accent, backgroundColor: "#201812" },
  badgeIcon: {
    width: 38,
    height: 38,
    borderRadius: 11,
    backgroundColor: color.card2,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 10,
  },
  badgeIconOn: { backgroundColor: color.accent },
  badgeTitle: { fontFamily: font.bodyBold, fontSize: 14, color: color.text },
  locked: { color: color.sub },
  badgeDesc: { fontFamily: font.body, fontSize: 11.5, color: color.faint, marginTop: 2 },
  progressText: { fontFamily: font.bodyMedium, fontSize: 10.5, color: color.faint, marginTop: 5 },
  unlockedTag: { fontFamily: font.bodyBold, fontSize: 11, color: color.teal, marginTop: 8 },
});
