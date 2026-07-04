import { useState } from "react";
import { View, Text, StyleSheet, ScrollView } from "react-native";
import { router } from "expo-router";
import { HeaderPage, Screen, Chip, TextField, BigButton } from "@/components/ui";
import { Icon } from "@/components/icons";
import { useMeasurements, useLogMeasurement } from "@/features/progress/api";
import { color, font, radius, spacing } from "@/lib/theme";

const TYPES = ["chest", "waist", "hips", "arms", "thighs", "shoulders", "calves"];

export default function Measurements() {
  const { data } = useMeasurements();
  const logMeasurement = useLogMeasurement();
  const [type, setType] = useState("chest");
  const [value, setValue] = useState("");

  const latestByType = new Map<string, (typeof rows)[number]>();
  const rows = data?.measurements ?? [];
  rows.forEach((m) => {
    if (!latestByType.has(m.measurementType)) latestByType.set(m.measurementType, m);
  });

  const onLog = async () => {
    await logMeasurement.mutateAsync({
      logDate: new Date().toISOString().slice(0, 10),
      measurementType: type,
      valueCm: Number(value),
    });
    setValue("");
  };

  return (
    <Screen>
      <HeaderPage title="Measurements" onBack={() => router.back()} />
      <ScrollView showsVerticalScrollIndicator={false}>
        {TYPES.map((t) => {
          const latest = latestByType.get(t);
          return (
            <View key={t} style={s.row}>
              <View style={s.icon}>
                <Icon name="ruler" color={color.accent} size={16} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={s.name}>{t[0].toUpperCase() + t.slice(1)}</Text>
                <Text style={s.meta}>{latest ? `Last: ${new Date(latest.logDate).toLocaleDateString()}` : "Not logged yet"}</Text>
              </View>
              <Text style={s.value}>{latest ? `${latest.valueCm} cm` : "—"}</Text>
            </View>
          );
        })}

        <Text style={s.sectionTitle}>Log a measurement</Text>
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 12 }}>
          {TYPES.map((t) => (
            <Chip key={t} label={t[0].toUpperCase() + t.slice(1)} selected={type === t} onPress={() => setType(t)} />
          ))}
        </View>
        <TextField label="Value (cm)" value={value} onChangeText={setValue} keyboardType="decimal-pad" />
        <BigButton label="Log measurement" onPress={onLog} loading={logMeasurement.isPending} disabled={!value} />
      </ScrollView>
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
  icon: { width: 36, height: 36, borderRadius: 11, backgroundColor: "rgba(255,122,61,0.14)", alignItems: "center", justifyContent: "center" },
  name: { fontFamily: font.bodyBold, fontSize: 13.5, color: color.text },
  meta: { fontFamily: font.body, fontSize: 11, color: color.faint, marginTop: 1 },
  value: { fontFamily: font.bodyBold, fontSize: 13, color: color.text },
  sectionTitle: { fontFamily: font.bodyBold, fontSize: 15, color: color.text, marginTop: spacing.lg, marginBottom: spacing.md },
});
