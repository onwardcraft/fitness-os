import { useState } from "react";
import { View, Text, StyleSheet } from "react-native";
import { router } from "expo-router";
import { HeaderPage, Screen, ToggleRow } from "@/components/ui";
import { color, font, spacing } from "@/lib/theme";

// Local-only for now — push delivery scheduling ships with the notifications
// backend (Phase 2/3 credentials milestone). Toggles persist per session so the
// screen is functional to interact with.
const OPTIONS = [
  { key: "workout", title: "Workout reminders", subtitle: "On your training days" },
  { key: "water", title: "Hydration nudges", subtitle: "Spread through the day" },
  { key: "streak", title: "Streak at risk", subtitle: "Evening reminder if you're close" },
  { key: "squad", title: "Squad activity", subtitle: "Friends' PRs and nudges" },
] as const;

export default function Notifications() {
  const [enabled, setEnabled] = useState<Record<string, boolean>>({ workout: true, water: true, streak: true, squad: false });

  return (
    <Screen scroll>
      <HeaderPage title="Notifications" onBack={() => router.back()} />
      {OPTIONS.map((o) => (
        <ToggleRow
          key={o.key}
          title={o.title}
          subtitle={o.subtitle}
          value={enabled[o.key]}
          onChange={(v) => setEnabled((s) => ({ ...s, [o.key]: v }))}
        />
      ))}
      <View style={s.note}>
        <Text style={s.noteText}>Push delivery turns on once notifications are enabled for your device.</Text>
      </View>
    </Screen>
  );
}

const s = StyleSheet.create({
  note: { marginTop: spacing.md, paddingHorizontal: 4 },
  noteText: { fontFamily: font.body, fontSize: 12, color: color.faint, lineHeight: 17 },
});
