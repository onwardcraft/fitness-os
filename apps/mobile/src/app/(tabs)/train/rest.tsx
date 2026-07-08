import { useEffect, useRef, useState } from "react";
import { Text, StyleSheet, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { HeaderPage, BigButton, GhostButton, Screen, RingProgress } from "@/components/ui";
import { scheduleRestOverNotification, cancelRestOverNotification } from "@/lib/notifications";
import { color, font } from "@/lib/theme";

export default function RestTimer() {
  const { seconds } = useLocalSearchParams<{ seconds?: string }>();
  const total = Number(seconds) || 90;
  const [remaining, setRemaining] = useState(total);
  const notificationId = useRef<string | null>(null);

  useEffect(() => {
    if (remaining <= 0) {
      cancelRestOverNotification(notificationId.current);
      router.back();
      return;
    }
    const t = setTimeout(() => setRemaining((r) => r - 1), 1000);
    return () => clearTimeout(t);
  }, [remaining]);

  // Scheduled once on mount (not re-derived from the per-second countdown
  // above) so a backgrounded app still gets notified when rest ends — the
  // in-screen ring alone throttles/pauses once the app isn't foregrounded.
  // ±15s adjustments explicitly reschedule; the natural per-second tick does not.
  useEffect(() => {
    let cancelled = false;
    scheduleRestOverNotification(total).then((id) => {
      if (cancelled) cancelRestOverNotification(id);
      else notificationId.current = id;
    });
    return () => {
      cancelled = true;
      cancelRestOverNotification(notificationId.current);
      notificationId.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const adjust = (deltaSec: number) => {
    setRemaining((r) => {
      const next = Math.max(0, r + deltaSec);
      cancelRestOverNotification(notificationId.current);
      notificationId.current = null;
      if (next > 0) scheduleRestOverNotification(next).then((id) => (notificationId.current = id));
      return next;
    });
  };

  const pct = (remaining / total) * 100;
  const mm = Math.floor(remaining / 60);
  const ss = remaining % 60;

  const skip = () => {
    cancelRestOverNotification(notificationId.current);
    router.back();
  };

  return (
    <Screen>
      <HeaderPage title="Rest" onBack={skip} />
      <View style={s.center}>
        <RingProgress pct={pct} size={170} strokeWidth={10}>
          <Text style={s.timeText}>
            {mm}:{String(ss).padStart(2, "0")}
          </Text>
        </RingProgress>
        <Text style={s.hint}>Next set coming up</Text>
      </View>
      <View style={{ flexDirection: "row", gap: 10, marginBottom: 8 }}>
        <GhostButton label="−15s" onPress={() => adjust(-15)} />
        <GhostButton label="+15s" onPress={() => adjust(15)} />
      </View>
      <BigButton label="Skip rest →" onPress={skip} />
    </Screen>
  );
}

const s = StyleSheet.create({
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
  timeText: { fontFamily: font.display, fontSize: 40, color: color.text, letterSpacing: -1 },
  hint: { fontFamily: font.body, fontSize: 13, color: color.sub, marginTop: 20 },
});
