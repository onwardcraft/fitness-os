import { useEffect } from "react";
import { View, Text, StyleSheet, Dimensions } from "react-native";
import { router } from "expo-router";
import Animated, { useSharedValue, useAnimatedStyle, withDelay, withTiming, Easing } from "react-native-reanimated";
import { Screen, BigButton } from "@/components/ui";
import { Icon } from "@/components/icons";
import { useRoutine, useStreaks } from "@/features/lifestyle/api";
import { color, font, spacing } from "@/lib/theme";

const CONFETTI_COLORS = [color.accent, color.blue, color.violet, color.amber, color.rose, color.teal];
const { width: SCREEN_WIDTH } = Dimensions.get("window");

function ConfettiPiece({ index }: { index: number }) {
  const progress = useSharedValue(0);
  useEffect(() => {
    progress.value = withDelay(index * 30, withTiming(1, { duration: 1200 + (index % 5) * 100, easing: Easing.out(Easing.quad) }));
  }, []);
  const style = useAnimatedStyle(() => ({
    opacity: 1 - progress.value,
    transform: [
      { translateY: progress.value * (300 + (index % 4) * 40) },
      { translateX: (index % 2 === 0 ? 1 : -1) * progress.value * 30 },
      { rotate: `${progress.value * 360 * (index % 2 === 0 ? 1 : -1)}deg` },
    ],
  }));
  const left = (index * 37) % (SCREEN_WIDTH - 40);
  return <Animated.View style={[s.confetti, { left, backgroundColor: CONFETTI_COLORS[index % CONFETTI_COLORS.length] }, style]} />;
}

export default function PeakDay() {
  const { data } = useRoutine();
  const { data: streaksData } = useStreaks();
  const streak = streaksData?.streaks.find((s) => s.streakType === "peak_day");

  return (
    <Screen>
      <View style={s.body}>
        {Array.from({ length: 22 }).map((_, i) => (
          <ConfettiPiece key={i} index={i} />
        ))}
        <View style={s.burst}>
          <Icon name="flame" color={color.onAccent} size={40} />
        </View>
        <Text style={s.title}>Peak Day! 🔥</Text>
        <Text style={s.subtitle}>
          You hit {data?.score?.pct ?? 100}/100 — that's {streak?.currentCount ?? 1} day{(streak?.currentCount ?? 1) === 1 ? "" : "s"} in a
          row.
        </Text>
        <BigButton label="Nice →" onPress={() => router.replace("/(tabs)/today")} />
      </View>
    </Screen>
  );
}

const s = StyleSheet.create({
  body: { flex: 1, alignItems: "center", justifyContent: "center", position: "relative", paddingHorizontal: spacing.md },
  confetti: { position: "absolute", top: -20, width: 8, height: 13, borderRadius: 2 },
  burst: {
    width: 120,
    height: 120,
    borderRadius: 99,
    backgroundColor: color.accent,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 22,
    shadowColor: color.accent,
    shadowOpacity: 0.5,
    shadowRadius: 30,
    shadowOffset: { width: 0, height: 14 },
    elevation: 10,
  },
  title: { fontFamily: font.display, fontSize: 28, color: color.text },
  subtitle: { fontFamily: font.body, fontSize: 13, color: color.sub, textAlign: "center", marginTop: 8, marginBottom: 24, maxWidth: 260 },
});
