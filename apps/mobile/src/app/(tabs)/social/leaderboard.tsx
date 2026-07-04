import { useState } from "react";
import { View, Text, StyleSheet } from "react-native";
import { router } from "expo-router";
import { HeaderPage, Screen, SegmentedControl } from "@/components/ui";
import { useLeaderboard } from "@/features/social/leaderboard-api";
import { color, font, radius } from "@/lib/theme";

const RANK_COLORS = [color.amber, color.sub, "#B08D57"];

export default function Leaderboard() {
  const [period, setPeriod] = useState<"week" | "month">("week");
  const { data } = useLeaderboard({ scope: "friends", period });
  const entries = data?.entries ?? [];

  return (
    <Screen scroll>
      <HeaderPage title="Leaderboard" onBack={() => router.back()} />
      <SegmentedControl
        options={[
          { label: "This week", value: "week" },
          { label: "This month", value: "month" },
        ]}
        value={period}
        onChange={setPeriod}
      />
      {entries.map((entry, i) => (
        <View key={entry.userId} style={[s.row, entry.isMe && s.rowMe]}>
          <View style={s.rank}>
            <Text style={[s.rankText, { color: RANK_COLORS[i] ?? color.sub }]}>{i + 1}</Text>
          </View>
          <Text style={s.name}>{entry.isMe ? "You" : entry.name}</Text>
          <Text style={s.points}>{entry.points}</Text>
        </View>
      ))}
      {entries.length === 0 ? (
        <Text style={{ color: color.faint, fontFamily: font.body }}>Add friends to see a leaderboard.</Text>
      ) : null}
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
  rowMe: { borderColor: color.accent, backgroundColor: "#201812" },
  rank: { width: 30, alignItems: "center" },
  rankText: { fontFamily: font.display, fontSize: 16 },
  name: { flex: 1, fontFamily: font.bodyBold, fontSize: 13.5, color: color.text },
  points: { fontFamily: font.bodyBold, fontSize: 14, color: color.text },
});
