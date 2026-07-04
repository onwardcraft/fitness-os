import { useState } from "react";
import { View, Text, StyleSheet, ScrollView } from "react-native";
import { router } from "expo-router";
import { HeaderPage, Screen, TextField, BigButton } from "@/components/ui";
import { useSleepLogs, useLogSleep } from "@/features/progress/api";
import { color, font, radius, spacing } from "@/lib/theme";

export default function Sleep() {
  const { data } = useSleepLogs();
  const logSleep = useLogSleep();
  const logs = data?.sleepLogs ?? [];
  const [hours, setHours] = useState("8");

  const onLog = async () => {
    await logSleep.mutateAsync({
      logDate: new Date().toISOString().slice(0, 10),
      durationMin: Math.round((Number(hours) || 8) * 60),
    });
  };

  const last = logs[0];

  return (
    <Screen>
      <HeaderPage title="Sleep" onBack={() => router.back()} />
      <View style={s.hero}>
        <Text style={s.heroLabel}>Last night</Text>
        <Text style={s.heroBig}>
          {last ? `${Math.floor(last.durationMin / 60)}h ${last.durationMin % 60}m` : "—"}
        </Text>
      </View>

      <TextField label="Log last night's sleep (hours)" value={hours} onChangeText={setHours} keyboardType="decimal-pad" />
      <BigButton label="Log sleep" onPress={onLog} loading={logSleep.isPending} />

      <Text style={s.sectionTitle}>Recent</Text>
      <ScrollView showsVerticalScrollIndicator={false}>
        {logs.map((log) => (
          <View key={log.logDate} style={s.row}>
            <Text style={s.rowValue}>
              {Math.floor(log.durationMin / 60)}h {log.durationMin % 60}m
            </Text>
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
  heroBig: { fontFamily: font.display, fontSize: 30, color: color.violet, marginTop: 4 },
  sectionTitle: { fontFamily: font.bodyBold, fontSize: 15, color: color.text, marginTop: spacing.lg, marginBottom: spacing.md },
  row: { flexDirection: "row", justifyContent: "space-between", backgroundColor: color.card, borderWidth: 1, borderColor: color.line, borderRadius: radius.sm, padding: 12, marginBottom: 8 },
  rowValue: { fontFamily: font.bodyBold, fontSize: 14, color: color.text },
  rowDate: { fontFamily: font.body, fontSize: 12, color: color.faint },
});
