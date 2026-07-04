import { useState } from "react";
import { View, Text, StyleSheet, ScrollView } from "react-native";
import { router } from "expo-router";
import { HeaderPage, Screen, TextField, BigButton } from "@/components/ui";
import { useActivity, useLogActivity } from "@/features/lifestyle/api";
import { color, font, radius, spacing } from "@/lib/theme";

const GOAL = 10000;

export default function Steps() {
  const { data } = useActivity();
  const logActivity = useLogActivity();
  const logs = [...(data?.activityLogs ?? [])].sort((a, b) => b.logDate.localeCompare(a.logDate));
  const today = logs.find((l) => l.logDate === new Date().toISOString().slice(0, 10));
  const [steps, setSteps] = useState(today ? String(today.steps) : "");

  const onLog = async () => {
    await logActivity.mutateAsync({ logDate: new Date().toISOString().slice(0, 10), steps: Number(steps) || 0 });
  };

  const pct = Math.min(100, Math.round(((today?.steps ?? 0) / GOAL) * 100));

  return (
    <Screen>
      <HeaderPage title="Steps · activity" onBack={() => router.back()} />
      <View style={s.hero}>
        <Text style={s.heroLabel}>Today</Text>
        <Text style={s.heroBig}>{today?.steps?.toLocaleString() ?? "0"}</Text>
        <Text style={s.heroSub}>Goal {GOAL.toLocaleString()} · {pct}%</Text>
      </View>

      <TextField label="Log today's steps" value={steps} onChangeText={setSteps} keyboardType="number-pad" />
      <BigButton label="Log steps" onPress={onLog} loading={logActivity.isPending} disabled={!steps} />

      <Text style={s.sectionTitle}>Recent</Text>
      <ScrollView showsVerticalScrollIndicator={false}>
        {logs.map((log) => (
          <View key={log.logDate} style={s.row}>
            <Text style={s.rowValue}>{log.steps.toLocaleString()} steps</Text>
            <Text style={s.rowDate}>{new Date(log.logDate).toLocaleDateString()}</Text>
          </View>
        ))}
      </ScrollView>
    </Screen>
  );
}

const s = StyleSheet.create({
  hero: { backgroundColor: color.card, borderWidth: 1, borderColor: color.line, borderRadius: radius.lg, padding: spacing.xl, marginBottom: spacing.md },
  heroLabel: { fontFamily: font.bodyMedium, fontSize: 12, color: color.faint },
  heroBig: { fontFamily: font.display, fontSize: 34, color: color.text, marginTop: 4 },
  heroSub: { fontFamily: font.bodyMedium, fontSize: 12, color: color.sub, marginTop: 2 },
  sectionTitle: { fontFamily: font.bodyBold, fontSize: 15, color: color.text, marginTop: spacing.lg, marginBottom: spacing.md },
  row: { flexDirection: "row", justifyContent: "space-between", backgroundColor: color.card, borderWidth: 1, borderColor: color.line, borderRadius: radius.sm, padding: 12, marginBottom: 8 },
  rowValue: { fontFamily: font.bodyBold, fontSize: 14, color: color.text },
  rowDate: { fontFamily: font.body, fontSize: 12, color: color.faint },
});
