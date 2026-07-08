import { useEffect, useState } from "react";
import { Text, StyleSheet, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { HeaderPage, BigButton, GhostButton, Screen, RingProgress } from "@/components/ui";
import { color, font } from "@/lib/theme";

export default function RestTimer() {
  const { seconds } = useLocalSearchParams<{ seconds?: string }>();
  const total = Number(seconds) || 90;
  const [remaining, setRemaining] = useState(total);

  useEffect(() => {
    if (remaining <= 0) {
      router.back();
      return;
    }
    const t = setTimeout(() => setRemaining((r) => r - 1), 1000);
    return () => clearTimeout(t);
  }, [remaining]);

  const pct = (remaining / total) * 100;
  const mm = Math.floor(remaining / 60);
  const ss = remaining % 60;

  return (
    <Screen>
      <HeaderPage title="Rest" onBack={() => router.back()} />
      <View style={s.center}>
        <RingProgress pct={pct} size={170} strokeWidth={10}>
          <Text style={s.timeText}>
            {mm}:{String(ss).padStart(2, "0")}
          </Text>
        </RingProgress>
        <Text style={s.hint}>Next set coming up</Text>
      </View>
      <View style={{ flexDirection: "row", gap: 10, marginBottom: 8 }}>
        <GhostButton label="−15s" onPress={() => setRemaining((r) => Math.max(0, r - 15))} />
        <GhostButton label="+15s" onPress={() => setRemaining((r) => r + 15)} />
      </View>
      <BigButton label="Skip rest →" onPress={() => router.back()} />
    </Screen>
  );
}

const s = StyleSheet.create({
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
  timeText: { fontFamily: font.display, fontSize: 40, color: color.text, letterSpacing: -1 },
  hint: { fontFamily: font.body, fontSize: 13, color: color.sub, marginTop: 20 },
});
