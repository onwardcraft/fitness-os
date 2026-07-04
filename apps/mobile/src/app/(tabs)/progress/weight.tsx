import { useState } from "react";
import { View, Text, StyleSheet, ScrollView } from "react-native";
import { router } from "expo-router";
import { HeaderPage, Screen, TextField, BigButton } from "@/components/ui";
import { useWeightLogs, useLogWeight } from "@/features/progress/api";
import { color, font, radius, spacing } from "@/lib/theme";

export default function BodyWeight() {
  const { data } = useWeightLogs();
  const logWeight = useLogWeight();
  const logs = data?.weightLogs ?? [];
  const [weight, setWeight] = useState(logs[0] ? String(logs[0].weightKg) : "");

  const onLog = async () => {
    await logWeight.mutateAsync({ logDate: new Date().toISOString().slice(0, 10), weightKg: Number(weight) });
  };

  return (
    <Screen>
      <HeaderPage title="Body weight" onBack={() => router.back()} />
      <View style={s.hero}>
        <Text style={s.heroLabel}>Current</Text>
        <Text style={s.heroBig}>{logs[0]?.weightKg ?? "—"}kg</Text>
      </View>

      <TextField label="Log today's weight (kg)" value={weight} onChangeText={setWeight} keyboardType="decimal-pad" />
      <BigButton label="Log weight" onPress={onLog} loading={logWeight.isPending} disabled={!weight} />

      <Text style={s.sectionTitle}>Recent</Text>
      <ScrollView showsVerticalScrollIndicator={false}>
        {logs.map((log) => (
          <View key={log.id} style={s.row}>
            <Text style={s.rowWeight}>{log.weightKg}kg</Text>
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
  sectionTitle: { fontFamily: font.bodyBold, fontSize: 15, color: color.text, marginTop: spacing.lg, marginBottom: spacing.md },
  row: { flexDirection: "row", justifyContent: "space-between", backgroundColor: color.card, borderWidth: 1, borderColor: color.line, borderRadius: radius.sm, padding: 12, marginBottom: 8 },
  rowWeight: { fontFamily: font.bodyBold, fontSize: 14, color: color.text },
  rowDate: { fontFamily: font.body, fontSize: 12, color: color.faint },
});
