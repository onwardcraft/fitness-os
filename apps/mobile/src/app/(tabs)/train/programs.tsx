import { View, Text, StyleSheet, Pressable } from "react-native";
import { router } from "expo-router";
import { HeaderPage, Screen, SmallButton } from "@/components/ui";
import { Icon } from "@/components/icons";
import { usePrograms, useActivateProgram } from "@/features/training/api";
import { color, font, radius, spacing } from "@/lib/theme";

function titleCase(s: string) {
  return s.replace(/_/g, " ").replace(/\b\w/g, (m) => m.toUpperCase());
}

export default function Programs() {
  const { data } = usePrograms();
  const activate = useActivateProgram();
  const programs = data?.programs ?? [];

  return (
    <Screen scroll>
      <HeaderPage title="Programs" onBack={() => router.back()} />
      <Text style={s.sub}>Your training plans. Switch anytime — your active plan drives the Train tab.</Text>

      {programs.length === 0 ? (
        <Text style={s.empty}>No programs yet.</Text>
      ) : (
        programs.map((p) => (
          <Pressable
            key={p.id}
            style={[s.card, p.isActive && s.cardActive]}
            onPress={() => router.push({ pathname: "/(tabs)/train/program/[id]", params: { id: p.id } })}
          >
            <View style={s.cardTop}>
              <View style={s.icon}>
                <Icon name="dumbbell" color={p.isActive ? color.accent : color.sub} size={18} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={s.name}>{p.name}</Text>
                <Text style={s.meta}>
                  {p.daysPerWeek}x/week · {titleCase(p.goal)}
                </Text>
              </View>
              {p.isActive ? (
                <View style={s.badge}>
                  <Text style={s.badgeText}>Active</Text>
                </View>
              ) : (
                <SmallButton label="Make active" variant="ghost" onPress={() => activate.mutate(p.id)} />
              )}
            </View>
          </Pressable>
        ))
      )}
    </Screen>
  );
}

const s = StyleSheet.create({
  sub: { fontFamily: font.body, fontSize: 13, color: color.sub, marginBottom: spacing.lg, lineHeight: 18 },
  empty: { fontFamily: font.body, fontSize: 13, color: color.faint },
  card: {
    backgroundColor: color.card,
    borderWidth: 1.5,
    borderColor: color.line,
    borderRadius: radius.md,
    padding: spacing.lg,
    marginBottom: 10,
  },
  cardActive: { borderColor: color.accent, backgroundColor: "#201812" },
  cardTop: { flexDirection: "row", alignItems: "center", gap: 12 },
  icon: { width: 40, height: 40, borderRadius: 12, backgroundColor: color.card2, alignItems: "center", justifyContent: "center" },
  name: { fontFamily: font.bodyBold, fontSize: 15, color: color.text, textTransform: "capitalize" },
  meta: { fontFamily: font.body, fontSize: 12, color: color.faint, marginTop: 2 },
  badge: { backgroundColor: color.accent, borderRadius: 99, paddingVertical: 5, paddingHorizontal: 12 },
  badgeText: { fontFamily: font.bodyBold, fontSize: 11.5, color: color.onAccent },
});
