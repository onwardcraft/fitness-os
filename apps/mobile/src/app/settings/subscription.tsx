import { View, Text, StyleSheet } from "react-native";
import { router } from "expo-router";
import { HeaderPage, Screen } from "@/components/ui";
import { Icon } from "@/components/icons";
import { color, font, radius, spacing } from "@/lib/theme";

const PREMIUM_PERKS = [
  "Unlimited custom programs",
  "Advanced progress analytics",
  "Full food database & barcode scan",
  "Squad challenges & leaderboards",
];

export default function Subscription() {
  return (
    <Screen scroll>
      <HeaderPage title="Subscription" onBack={() => router.back()} />

      <View style={s.current}>
        <Text style={s.currentLabel}>Current plan</Text>
        <Text style={s.currentPlan}>Free</Text>
        <Text style={s.currentSub}>Everything you need to train and track — no limits on the core loop.</Text>
      </View>

      <View style={s.premium}>
        <View style={s.premiumHead}>
          <Icon name="flame" color={color.accent} size={20} />
          <Text style={s.premiumTitle}>Nishaana Premium</Text>
        </View>
        {PREMIUM_PERKS.map((p) => (
          <View key={p} style={s.perkRow}>
            <Icon name="check" color={color.teal} size={15} />
            <Text style={s.perkText}>{p}</Text>
          </View>
        ))}
        <View style={s.soon}>
          <Text style={s.soonText}>Coming soon</Text>
        </View>
      </View>
    </Screen>
  );
}

const s = StyleSheet.create({
  current: {
    backgroundColor: color.card,
    borderWidth: 1,
    borderColor: color.line,
    borderRadius: radius.lg,
    padding: spacing.xl,
    marginBottom: spacing.lg,
  },
  currentLabel: { fontFamily: font.bodyMedium, fontSize: 12, color: color.faint },
  currentPlan: { fontFamily: font.display, fontSize: 28, color: color.text, marginTop: 4 },
  currentSub: { fontFamily: font.body, fontSize: 12.5, color: color.sub, lineHeight: 18, marginTop: 6 },
  premium: {
    backgroundColor: "#201812",
    borderWidth: 1,
    borderColor: color.accent,
    borderRadius: radius.lg,
    padding: spacing.xl,
    gap: 10,
  },
  premiumHead: { flexDirection: "row", alignItems: "center", gap: 9, marginBottom: 4 },
  premiumTitle: { fontFamily: font.display, fontSize: 18, color: color.text },
  perkRow: { flexDirection: "row", alignItems: "center", gap: 10 },
  perkText: { fontFamily: font.bodyMedium, fontSize: 13, color: color.sub },
  soon: {
    alignSelf: "flex-start",
    marginTop: 8,
    backgroundColor: color.accent,
    borderRadius: 99,
    paddingVertical: 6,
    paddingHorizontal: 14,
  },
  soonText: { fontFamily: font.bodyBold, fontSize: 12, color: color.onAccent },
});
